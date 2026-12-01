from datetime import date, datetime, timedelta
from unittest import TestCase
from unittest.mock import MagicMock,patch
from app import create_app
from security import issue_access_token
from admin_user_profiles import validate_user_update


class AdminNamespaceTests(TestCase):
    def setUp(self):
        self.app=create_app(); self.client=self.app.test_client()
        self.app.add_url_rule('/api/admin/future-route',view_func=lambda:{'private':'protected centrally'})

    def auth(self,role='admin'):
        return {'Authorization':'Bearer '+issue_access_token({'user_id':1,'role':role})}

    def admin_routes(self):
        for rule in self.app.url_map.iter_rules():
            if rule.rule.startswith('/api/admin/'):
                url=rule.rule
                import re
                url=re.sub(r'<[^>]+>','1',url)
                for method in sorted(rule.methods-{'OPTIONS','HEAD'}): yield url,method

    def test_every_admin_route_and_method_denies_anonymous_and_non_admin_roles(self):
        with patch('db.get_db_connection',side_effect=AssertionError('Unauthorized request reached database')):
            for url,method in self.admin_routes():
                with self.subTest(url=url,method=method):
                    self.assertEqual(self.client.open(url,method=method,json={}).status_code,401)
                    self.assertEqual(self.client.open(url,method=method,headers={'Authorization':'Bearer invalid'},json={}).status_code,401)
                    for role in ['student','sponsor','advisor']:
                        self.assertEqual(self.client.open(url,method=method,headers=self.auth(role),json={}).status_code,403)

    def test_all_routes_recheck_restricted_missing_and_changed_role_accounts(self):
        connection=MagicMock(); cursor=connection.cursor.return_value.__enter__.return_value
        with patch('db.get_db_connection',return_value=connection):
            for account in [None,{'status':'disabled'},{'status':'suspended'},{'status':'pending'},{'status':'rejected'}]:
                cursor.fetchone.return_value=account
                for url,method in self.admin_routes():
                    with self.subTest(url=url,method=method,account=account):
                        self.assertEqual(self.client.open(url,method=method,headers=self.auth(),json={}).status_code,403)
            self.assertEqual(cursor.execute.call_args.args[1],(1,'admin'))

    def test_future_route_requires_active_admin_and_expired_tokens_are_denied(self):
        with patch('security.verify_active_account',return_value=None):
            self.assertEqual(self.client.get('/api/admin/future-route',headers=self.auth()).status_code,200)
        with patch('security.TOKEN_MAX_AGE',-1):
            for url,method in self.admin_routes():
                self.assertEqual(self.client.open(url,method=method,headers=self.auth(),json={}).status_code,401)

    def test_cors_preflight_exposes_no_admin_data(self):
        response=self.client.options('/api/admin/reports',headers={'Origin':'http://localhost:5173','Access-Control-Request-Method':'GET'})
        self.assertEqual(response.status_code,200)
        self.assertFalse(response.data)


class AdminStatusTests(TestCase):
    def setUp(self):
        self.enterContext(patch('security.verify_active_account',return_value=None))
        self.client=create_app().test_client()
        self.headers={'Authorization':'Bearer '+issue_access_token({'user_id':1,'role':'admin'})}

    def test_admin_cannot_disable_itself(self):
        self.assertEqual(self.client.patch('/api/admin/users/1/status',headers=self.headers,json={'status':'disabled'}).status_code,403)


class AdminScholarshipDeletionTests(TestCase):
    def setUp(self):
        self.enterContext(patch("security.verify_active_account", return_value=None))
        self.enterContext(patch("routes.admin.malaysia_now", return_value=datetime.fromisoformat("2026-12-01T10:30:00+08:00")))
        self.connect = self.enterContext(patch("routes.admin.get_db_connection"))
        self.has_links = self.enterContext(patch("routes.admin.has_linked_records", return_value=False))
        self.connection = self.connect.return_value
        self.cursor = self.connection.cursor.return_value
        self.client = create_app().test_client()
        self.headers = {"Authorization": "Bearer " + issue_access_token({"user_id": 1, "role": "admin"})}
        self.url = "/api/admin/scholarships/17"

    def test_listing_flags_manageable_deadlines_without_exposing_metadata(self):
        self.cursor.fetchone.return_value = None
        self.cursor.fetchall.return_value = [
            {"deadline": None, "import_metadata": {"deadline_at": "2026-12-01T02:30:00Z", "source_notes": "private"}},
            {"deadline": date(2026, 12, 1), "import_metadata": {}},
            {"deadline": date(2026, 11, 30), "import_metadata": {}},
        ]
        response = self.client.get("/api/admin/scholarships", headers=self.headers)
        self.assertEqual(response.status_code, 200)
        rows = response.json["scholarships"]
        self.assertEqual([item["deadline_passed"] for item in rows], [True, False, True])
        self.assertEqual(rows[0]["deadline_at"], "2026-12-01T10:30:00+08:00")
        self.assertNotIn("import_metadata", rows[0])

    def test_expired_listing_is_locked_removed_and_audited(self):
        self.cursor.fetchone.return_value = {"deadline": date(2026, 11, 30)}
        response = self.client.delete(self.url, headers=self.headers, json={"confirm_scholarship_id": 17})
        self.assertEqual(response.status_code, 200)
        self.assertIn("for update", self.cursor.execute.call_args_list[0].args[0])
        self.has_links.assert_called_once_with(self.cursor, "scholarship", 17)
        self.assertEqual(self.cursor.execute.call_args_list[1].args, ("delete from scholarship where scholarship_id = %s", (17,)))
        self.assertEqual(self.cursor.execute.call_args.args[1], (1, "delete_scholarship", "Scholarship 17"))
        self.connection.commit.assert_called_once()

    def test_missing_future_unconfirmed_or_invalid_deadlines_preserve_listing(self):
        rows = [
            (None, 404),
            ({"deadline": date(2026, 12, 1)}, 409),
            ({"deadline": date(2026, 11, 30), "import_metadata": {"deadline_at": "2026-12-01T10:31:00+08:00"}}, 409),
            ({"deadline": None, "import_metadata": {"declared_closed": True}}, 409),
            ({"deadline": date(2026, 11, 30), "import_metadata": {"deadline_at": "invalid"}}, 409),
        ]
        for row, status in rows:
            with self.subTest(row=row):
                self.cursor.execute.reset_mock()
                self.cursor.fetchone.return_value = row
                response = self.client.delete(self.url, headers=self.headers, json={"confirm_scholarship_id": 17})
                self.assertEqual(response.status_code, status)
                self.cursor.execute.assert_called_once()
        self.has_links.assert_not_called()
        self.connection.commit.assert_not_called()

    def test_linked_records_block_deletion_even_at_exact_cutoff(self):
        self.cursor.fetchone.return_value = {"deadline": None, "import_metadata": {"deadline_at": "2026-12-01T10:30:00"}}
        self.has_links.return_value = True
        response = self.client.delete(self.url, headers=self.headers, json={"confirm_scholarship_id": 17})
        self.assertEqual(response.status_code, 409)
        self.assertIn("linked records", response.json["error"])
        self.cursor.execute.assert_called_once()
        self.connection.commit.assert_not_called()
        self.connection.rollback.assert_called_once()

    def test_delete_requires_confirmation_before_database_access(self):
        response = self.client.delete(self.url, headers=self.headers, json={"confirm_scholarship_id": 19})
        self.assertEqual(response.status_code, 400)
        self.connect.assert_not_called()


class RetiredSubscriptionTests(TestCase):
    @patch('security.verify_active_account', return_value=None)
    @patch('db.get_db_connection')
    def test_old_subscription_and_billing_endpoints_are_unavailable(self, get_db_connection, verify_account):
        client = create_app().test_client()
        admin = {'Authorization': 'Bearer ' + issue_access_token({'user_id': 1, 'role': 'admin'})}
        provider = {'Authorization': 'Bearer ' + issue_access_token({'user_id': 7, 'role': 'sponsor'})}
        routes = (
            ('GET', '/api/admin/subscriptions', admin),
            ('POST', '/api/admin/subscription-plans', admin),
            ('PATCH', '/api/admin/subscription-plans/1', admin),
            ('PATCH', '/api/admin/subscription-plans/1/availability', admin),
            ('GET', '/api/sponsors/7/subscriptions', provider),
            ('POST', '/api/sponsors/7/subscriptions', provider),
            ('GET', '/api/sponsors/7/billing', provider),
            ('POST', '/api/sponsors/7/billing/checkout', provider),
            ('POST', '/api/sponsors/7/billing/portal', provider),
            ('POST', '/api/sponsors/7/billing/refresh', provider),
            ('POST', '/api/billing/stripe/webhook', {}),
        )
        for method, path, headers in routes:
            with self.subTest(method=method, path=path):
                self.assertEqual(client.open(path, method=method, headers=headers).status_code, 404)
        get_db_connection.assert_not_called()


class ExtendedProfileValidationTests(TestCase):
    def test_student_fields_validate_without_permitting_role_changes(self):
        clean,error=validate_user_update({'cgpa':'3.75','date_of_birth':'2000-01-01','gender':'Female','nationality':'Malaysian'},'student')
        self.assertIsNone(error); self.assertEqual(clean['cgpa'],3.75)
        for values in [{'cgpa':True},{'cgpa':'NaN'},{'cgpa':4.1},{'date_of_birth':(date.today()+timedelta(days=1)).isoformat()},{'role':'admin'}]:
            self.assertIsNotNone(validate_user_update(values,'student')[1])

    def test_advisor_fields_and_zero_values_are_validated(self):
        clean,error=validate_user_update({'experience_years':0,'institution':'University','professional_title':'Advisor','bio':'Academic guidance.'},'advisor')
        self.assertIsNone(error); self.assertEqual(clean['experience_years'],0)
        for value in [True,'NaN',1.5,61]: self.assertIsNotNone(validate_user_update({'experience_years':value},'advisor')[1])

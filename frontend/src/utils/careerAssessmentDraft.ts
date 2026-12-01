import assessment from '../data/career-assessment'
import { getStoredUser } from './authStorage'
import type { AssessmentAnswers } from './careerAssessment'

type CareerDraft = { section: number; answers: AssessmentAnswers; rankings: string[] }

function draftKey() {
  const user = getStoredUser()
  return user?.role === 'student' ? `scholarone-career-draft-v1-${user.user_id}` : null
}

export function readCareerDraft(): CareerDraft | null {
  try {
    const key = draftKey()
    if (!key) return null
    const draft = JSON.parse(sessionStorage.getItem(key) || 'null')
    if (!draft || !Number.isInteger(draft.section) || draft.section < 0 || draft.section > 3
      || !draft.answers || typeof draft.answers !== 'object' || Array.isArray(draft.answers)
      || !Array.isArray(draft.rankings) || draft.rankings.length > 3
      || new Set(draft.rankings).size !== draft.rankings.length
      || !draft.rankings.every((id: unknown) => assessment.values.some(value => value.id === id))) return null
    const validAnswers = Object.entries(draft.answers).every(([id, value]) => {
      const aptitude = assessment.aptitude.find(question => question.id === id)
      const scale = [...assessment.riasec, ...assessment.ocean].some(question => question.id === id)
      return typeof value === 'number' && Number.isInteger(value)
        && (aptitude ? value >= 0 && value < aptitude.options.length : scale && value >= 1 && value <= 5)
    })
    return validAnswers && (Object.keys(draft.answers).length || draft.rankings.length) ? draft : null
  } catch { return null }
}

export function saveCareerDraft(draft: CareerDraft) {
  try {
    const key = draftKey()
    if (key) sessionStorage.setItem(key, JSON.stringify(draft))
  } catch { /* Assessment remains usable when browser storage is unavailable. */ }
}

export function clearCareerDraft() {
  try {
    const key = draftKey()
    if (key) sessionStorage.removeItem(key)
  } catch { /* Browser storage may be unavailable. */ }
}

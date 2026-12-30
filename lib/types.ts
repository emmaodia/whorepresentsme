export type Level = 'Federal' | 'State' | 'Local'
export type Gender = 'Male' | 'Female' | 'Prefer not to say'
export type OfficialStatus = 'active' | 'former' | 'deceased'
export type ContributionStatus = 'pending' | 'approved' | 'rejected' | 'duplicate'
export type ChangeType = 'new_official' | 'field_update' | 'correction' | 'photo'

export interface State {
  id: number
  name: string
  slug: string
  zone: string
  capital: string
}

export interface Party {
  id: number
  name: string
  abbreviation: string
  color_hex: string
}

export interface Office {
  id: number
  title: string
  level: Level
  category: 'Executive' | 'Legislative'
  constituency_type: string | null
}

export interface Official {
  id: string
  full_name: string
  gender: Gender | null
  office_id: number
  party_id: number | null
  state_id: number | null
  constituency: string | null
  photo_url: string | null
  date_of_birth: string | null
  term_start: string | null
  term_end: string | null
  next_election_date: string | null
  phone: string | null
  official_email: string | null
  official_website: string | null
  twitter_handle: string | null
  bio: string | null
  status: OfficialStatus
  verified: boolean
  source_url: string | null
  bills_sponsored: number | null
  motions_moved: number | null
  attendance_pct: number | null
  first_elected: string | null
  created_at: string
  updated_at: string
}

export interface OfficialWithRefs extends Official {
  offices: Office
  parties: Party | null
  states: State | null
}

export interface Contribution {
  id: string
  official_id: string | null
  contributor_name: string | null
  contributor_email: string | null
  change_type: ChangeType
  field_name: string | null
  proposed_value: string | null
  current_value: string | null
  source_url: string
  notes: string | null
  status: ContributionStatus
  reviewer_id: string | null
  reviewer_notes: string | null
  submitted_at: string
  reviewed_at: string | null
}

export interface DirectoryFilters {
  search: string
  level: Level | 'all'
  state: string
  party: string
  gender: string
  category: string
}

export type NoteType =
  | 'general'
  | 'seat_dispute'
  | 'party_change'
  | 'vacancy'
  | 'correction'
  | 'historical'

export interface OfficialNote {
  id:          string
  official_id: string
  note:        string
  note_type:   NoteType
  is_public:   boolean
  added_by:    string
  created_at:  string
  updated_at:  string
}

// ─── 2027 candidates (INEC final lists) ───────────────────────────────────────

export type CandidateElectionType =
  | 'presidential'
  | 'senate'
  | 'house_of_reps'
  | 'governorship'
  | 'state_assembly'

export type CandidatePosition = 'candidate' | 'running_mate'
export type CandidateStatus = 'nominated' | 'court_order' | 'withdrawn' | 'substituted' | 'disqualified'

export interface CandidateSource {
  id: number
  election_type: CandidateElectionType
  covers: string | null
  title: string
  published_on: string | null
  url: string
  row_count: number | null
}

export interface Candidate {
  id: number
  election_type: CandidateElectionType
  election_date: string
  state_id: number | null
  state_name: string            // '' for presidential
  constituency: string | null   // as printed by INEC
  constituency_key: string      // normalised grouping key
  ticket_no: number
  position: CandidatePosition
  full_name: string             // as printed (SURNAME OTHER NAMES); '' when withheld
  party_id: number | null
  party_code: string
  gender: Gender | null
  age: number | null
  age_raw: string | null
  disability: string | null
  qualifications: string | null
  remarks: string | null
  status: CandidateStatus
  source_id: number | null
  source_page: number | null
}

export interface CandidateWithRefs extends Candidate {
  parties: Party | null
  candidate_sources: CandidateSource | null
}

export interface CandidateElectionSummary {
  election_type: CandidateElectionType
  election_date: string
  state_count: number
  race_count: number
  candidate_count: number
  female_count: number
  party_count: number
}

export interface CandidateStateSummary {
  election_type: CandidateElectionType
  state_id: number | null
  state_name: string
  race_count: number
  candidate_count: number
  female_count: number
  party_count: number
}

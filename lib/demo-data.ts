import type {
  ApplicantProfile,
  ApplicationProject,
  DraftOutput,
  EpisodeCard,
  EvaluationOutput,
  InterviewPrepOutput,
  StrategyOutput
} from "@/lib/schemas";

export const DEMO_USER_ID = "00000000-0000-4000-8000-000000000001";

const now = new Date("2026-05-14T09:00:00.000Z").toISOString();

export const demoEpisodeCards: EpisodeCard[] = [
  {
    id: "ep-retention-ops",
    user_id: DEMO_USER_ID,
    code: "OPS-001",
    title: "이탈 위험 리뷰 프로세스 재정비",
    period: "2025.03-2025.05",
    one_line_summary:
      "흩어진 고객 리뷰와 CS 메모를 재분류해 반복 이슈를 찾고 대응 우선순위를 만들었다.",
    situation:
      "인턴 프로젝트에서 고객 피드백이 채널별로 흩어져 있어 제품팀과 운영팀이 같은 문제를 다르게 이해했다.",
    task_or_problem:
      "짧은 기간 안에 반복 불만을 분류하고, 개선 후보를 객관적으로 제시해야 했다.",
    action:
      "리뷰 텍스트를 유형별로 태깅하고 빈도, 심각도, 대응 가능성을 기준으로 우선순위 매트릭스를 만들었다.",
    result:
      "팀 회의에서 상위 이슈 5개가 합의되었고, FAQ 개선과 알림 문구 수정이 먼저 실행되었다.",
    competency_tags: ["문제구조화", "고객관점", "운영개선"],
    prompt_matches: ["지원동기", "문제해결", "직무역량"],
    distinctiveness_score: 82,
    distinctiveness_reason:
      "단순 분석이 아니라 여러 이해관계자의 해석 차이를 줄인 경험이라 실무 안전성이 높다.",
    details_to_preserve: ["빈도/심각도/대응 가능성 3축", "상위 이슈 5개 합의"],
    risks: ["정량 성과가 부족하므로 숫자를 과장하지 말 것"],
    missing_questions: ["실제 사용한 태그 수", "회의 이후 반영된 구체 문구"],
    status: "confirmed",
    created_at: now,
    updated_at: now
  },
  {
    id: "ep-npm-review",
    user_id: DEMO_USER_ID,
    code: "PROD-002",
    title: "리뷰 서비스 MVP 구축",
    period: "2025.09-2025.11",
    one_line_summary:
      "사용자 리뷰 수집부터 관리자 검수까지 이어지는 MVP 흐름을 직접 설계하고 구현했다.",
    situation:
      "작은 팀에서 리뷰 수집 기능을 빠르게 검증해야 했고, 요구사항이 계속 바뀌는 상황이었다.",
    task_or_problem:
      "프론트, API, 데이터 모델을 동시에 정리하면서도 데모 가능한 수준의 안정성을 확보해야 했다.",
    action:
      "핵심 흐름을 업로드, 검수, 공개 상태로 나누고 각 상태별 오류/빈 화면/수정 경로를 먼저 정의했다.",
    result:
      "데모에서 운영자가 리뷰 상태를 한 화면에서 추적할 수 있었고, 후속 기능 범위를 줄이는 기준이 생겼다.",
    competency_tags: ["MVP설계", "프론트엔드", "데이터모델링"],
    prompt_matches: ["프로젝트경험", "협업", "직무역량"],
    distinctiveness_score: 88,
    distinctiveness_reason:
      "기능 구현보다 운영자가 실제로 관리할 수 있는 상태 설계에 초점을 둔 점이 차별적이다.",
    details_to_preserve: ["업로드/검수/공개 상태 구분", "빈 화면과 오류 상태 선정"],
    risks: ["기술 스택을 나열하는 답변으로 흐르지 않게 주의"],
    missing_questions: ["팀원 수", "본인이 맡은 정확한 범위"],
    status: "confirmed",
    created_at: now,
    updated_at: now
  },
  {
    id: "ep-self-intro-bank",
    user_id: DEMO_USER_ID,
    code: "WRIT-003",
    title: "자기소개서 경험 카드화",
    period: "2026.01-2026.02",
    one_line_summary:
      "과거 프로젝트 기록을 재사용 가능한 STAR 카드로 바꿔 지원서 작성 시간을 줄였다.",
    situation:
      "지원서마다 같은 경험을 새로 떠올리다 보니 문항별 논리가 흔들리고 표현이 반복됐다.",
    task_or_problem:
      "면접에서 검증 가능한 사실만 남기면서 회사별로 조합 가능한 소재 체계를 만들어야 했다.",
    action:
      "각 경험을 상황, 문제, 행동, 결과, 보존할 디테일, 리스크 질문으로 분해했다.",
    result:
      "문항을 받으면 먼저 카드 후보를 고르는 방식으로 바뀌어 초안 작성 속도와 일관성이 좋아졌다.",
    competency_tags: ["자기인식", "문서화", "전략적사고"],
    prompt_matches: ["성장과정", "강점약점", "입사후포부"],
    distinctiveness_score: 79,
    distinctiveness_reason:
      "지원서 작성 자체를 시스템화한 경험이라 ApplicantOS의 핵심 가치와 직접 연결된다.",
    details_to_preserve: ["보존할 디테일", "리스크 질문", "문항별 카드 후보"],
    risks: ["결과를 수치로 꾸미지 말고 과정 개선 중심으로 설명"],
    missing_questions: ["실제 작성 시간이 얼마나 줄었는지", "가장 많이 재사용한 카드"],
    status: "draft",
    created_at: now,
    updated_at: now
  }
];

export const demoProfile: ApplicantProfile = {
  id: "profile-demo",
  user_id: DEMO_USER_ID,
  core_persona:
    "흩어진 사용자 경험과 프로젝트 기록을 구조화해 팀이 바로 실행할 수 있는 기준으로 바꾸는 실무형 빌더.",
  recurring_patterns: [
    "모호한 문제를 상태, 기준, 우선순위로 나눈다.",
    "문서와 인터페이스를 통해 이해관계자의 해석 차이를 줄인다.",
    "성과를 과장하기보다 검증 가능한 사실과 다음 행동을 남긴다."
  ],
  signature_phrases: [
    "같은 문제를 다르게 보고 있던 지점을 먼저 맞췄습니다.",
    "실행 가능한 기준으로 쪼개는 데 집중했습니다.",
    "면접에서 다시 물어도 방어 가능한 사실만 남겼습니다."
  ],
  weakness_frames: [
    "초기에 기준을 세우느라 속도가 느려 보일 수 있지만, 이후 수정 비용을 줄이는 방식으로 보완한다.",
    "디테일을 오래 붙잡는 편이라 데드라인 전에는 의사결정 기준을 먼저 합의한다."
  ],
  differentiators: [
    "경험을 이야기로만 남기지 않고 재사용 가능한 카드와 기준으로 만든다.",
    "운영자, 사용자, 평가자 관점을 동시에 확인한다.",
    "자소서 문장보다 면접 검증 가능성을 먼저 본다."
  ],
  created_at: now,
  updated_at: now
};

export const demoApplication: ApplicationProject = {
  id: "app-demo-1",
  user_id: DEMO_USER_ID,
  company: "넥스트커리어",
  role: "Product Operations Intern",
  jd_text:
    "고객 피드백 분석, 리뷰 운영 프로세스 개선, 데이터 기반 우선순위 제안, 제품/CS/마케팅 팀과의 협업 경험을 우대합니다.",
  company_research: {
    notes: [
      "데모 회사 데이터입니다.",
      "실제 기업 사실은 사용자가 제공하거나 검색/출처 확인 후 반영해야 합니다."
    ]
  },
  status: "drafting",
  created_at: now,
  updated_at: now,
  prompts: [
    {
      id: "prompt-demo-1",
      prompt_text: "지원 직무와 관련된 본인의 강점과 경험을 설명해 주세요.",
      character_limit: 700,
      strategy: {},
      created_at: now
    },
    {
      id: "prompt-demo-2",
      prompt_text: "협업 과정에서 어려움을 해결한 경험을 설명해 주세요.",
      character_limit: 700,
      strategy: {},
      created_at: now
    }
  ]
};

export const demoStrategy: StrategyOutput = {
  company_analysis: {
    likely_priorities: ["고객 피드백 구조화", "운영 개선 실행력", "협업 커뮤니케이션"],
    jd_keywords: ["피드백 분석", "운영 프로세스", "우선순위", "협업"],
    risks_or_unknowns: ["실제 회사 제품/시장 정보는 아직 출처가 부족합니다."]
  },
  prompt_strategies: [
    {
      prompt_id: "prompt-demo-1",
      prompt_summary: "직무 강점과 관련 경험",
      true_question: "직무와 연결되는 실제 강점이 무엇인지 검증",
      answer_type: "competency",
      target_angle: "리뷰/CS 데이터를 실행 기준으로 바꾼 사람",
      hook: "흩어진 고객 피드백을 팀의 실행 기준으로 바꾼 장면",
      company_bridge: "Product Operations 업무의 반복 이슈 정리와 우선순위 제안으로 연결",
      ending: "확인 가능한 산출물과 입사 후 적용 방식으로 마무리",
      primary_episode_id: "ep-retention-ops",
      secondary_episode_id: "ep-npm-review",
      selected_episode_ids: ["ep-retention-ops", "ep-npm-review"],
      evidence_to_use: ["빈도/심각도/대응 가능성 3축", "상태별 오류/빈 화면 정의"],
      claims_to_avoid: ["매출 상승", "고객 이탈률 개선 등 확인되지 않은 숫자"],
      bad_answer_patterns: ["데이터 기반이라는 말만 반복하는 답변"],
      interview_followup_risks: ["분류 기준과 본인 역할 범위를 물을 수 있음"],
      missing_user_inputs: ["실제 분석한 데이터 규모"],
      character_plan: "문제 인식 20%, 행동 55%, 결과와 직무 연결 25%"
    }
  ],
  needs_user_input: ["회사 제품명과 최근 채용 공고 원문 출처를 추가하면 전략 정확도가 올라갑니다."]
};

export const demoDraft: DraftOutput = {
  prompt_id: "prompt-demo-1",
  content:
    "저의 강점은 흩어진 사용자 피드백을 실행 가능한 기준으로 바꾸는 것입니다. 인턴 프로젝트에서 고객 리뷰와 CS 메모가 채널별로 흩어져 제품팀과 운영팀이 같은 문제를 다르게 이해하는 상황이 있었습니다. 저는 리뷰를 유형별로 태깅하고 빈도, 심각도, 대응 가능성을 기준으로 우선순위 매트릭스를 만들었습니다. 그 결과 회의에서 상위 이슈 5개가 합의되었고, FAQ 개선과 알림 문구 수정이 먼저 실행되었습니다. 이 경험을 통해 단순히 의견을 모으는 것이 아니라 팀이 같은 기준으로 움직이게 만드는 운영 설계가 중요하다는 것을 배웠습니다.",
  character_count: 298,
  used_episode_ids: ["ep-retention-ops"],
  claim_trace: [
    {
      claim: "고객 리뷰와 CS 메모가 채널별로 흩어져 있었다.",
      source_type: "episode_card",
      source_id: "ep-retention-ops",
      confidence: "high",
      needs_user_input: false
    }
  ],
  needs_user_input: ["실제 데이터 규모나 분석 기간이 있으면 한 문장 보강 가능합니다."]
};

export const demoEvaluation: EvaluationOutput = {
  overall_score: 82,
  claim_audit: [
    {
      claim: "상위 이슈 5개가 합의되었다.",
      status: "likely_follow_up",
      reason: "면접에서 기준과 회의 결과를 물을 가능성이 높습니다.",
      evidence_needed: "회의 메모 또는 실행 항목"
    }
  ],
  hr_view: ["직무와 경험 연결이 명확합니다.", "지원 회사 맥락이 더 들어가면 좋습니다."],
  practitioner_view: ["분류 기준이 구체적입니다.", "분석 도구와 데이터 규모가 빠져 있습니다."],
  executive_view: ["팀 합의를 만든 점은 좋지만 사업 임팩트는 조심스럽게 표현해야 합니다."],
  c_level_view: ["확인되지 않은 성과 지표를 만들지 않은 점은 신뢰를 줍니다."],
  risk_flags: ["상위 이슈 5개 이후 실제 성과를 과장하지 말 것"],
  revision_checklist: ["회사 JD의 핵심 표현 1개를 자연스럽게 연결", "분석 규모 확인 후 추가"],
  interview_followups: ["우선순위 매트릭스의 기준은 어떻게 정했나요?"]
};

export const demoInterviewPrep: InterviewPrepOutput = {
  defense_points: [
    "본인이 직접 한 분류/기준 설계와 팀 합의 결과를 구분한다.",
    "성과 수치는 과장하지 않고 실행된 산출물만 말한다."
  ],
  claim_audit: [
    {
      claim: "FAQ 개선과 알림 문구 수정이 먼저 실행되었다.",
      status: "likely_follow_up",
      preparation_note: "어떤 문구가 어떻게 바뀌었는지 확인하면 좋습니다."
    }
  ],
  interviewer_questions: [
    {
      lens: "practitioner",
      question: "우선순위 매트릭스의 기준은 어떻게 정했나요?",
      intent: "실제 판단 기준과 분석 깊이 확인",
      answer_direction: "빈도만으로 부족했던 이유와 3축 기준을 설명",
      evidence_to_prepare: ["ep-retention-ops"]
    }
  ],
  questions: [
    "고객 피드백을 분류할 때 가장 판단이 어려웠던 기준은 무엇이었나요?",
    "제품팀과 운영팀의 의견이 갈렸을 때 어떻게 합의했나요?"
  ],
  pressure_questions: [
    "실제 성과가 크지 않은 프로젝트를 과장한 것 아닌가요?",
    "데이터 분석이라기보다 단순 정리 아닌가요?"
  ],
  answer_outlines: [
    {
      question: "우선순위 매트릭스의 기준은 어떻게 정했나요?",
      outline: [
        "처음에는 빈도만 봤지만 실행 우선순위에는 부족했다.",
        "심각도와 대응 가능성을 추가해 팀이 바로 움직일 수 있게 했다.",
        "결과 수치를 만들기보다 합의된 이슈와 실행 항목을 중심으로 설명한다."
      ],
      linked_episode_ids: ["ep-retention-ops"]
    }
  ],
  reverse_questions: [
    "입사 후 고객 피드백이 제품 의사결정으로 이어지는 현재 프로세스는 어떻게 운영되고 있나요?"
  ],
  needs_user_input: []
};

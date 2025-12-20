export interface CopilotUsage {
  day: string;
  total_suggestions_count: number;
  total_acceptances_count: number;
  total_lines_suggested: number;
  total_lines_accepted: number;
  total_active_users: number;
  total_chat_acceptances?: number;
  total_chat_turns?: number;
  total_active_chat_users?: number;
}

export interface LanguageBreakdown {
  language: string;
  total_engaged_users: number;
}

export interface EditorBreakdown {
  editor: string;
  total_engaged_users: number;
}

export interface CopilotSeat {
  assignee: {
    login: string;
    id: number;
    avatar_url: string;
  };
  assigning_team?: {
    id: number;
    name: string;
  };
  created_at: string;
  updated_at: string;
  last_activity_at?: string;
  last_activity_editor?: string;
}

export interface CopilotBilling {
  seat_breakdown: {
    total: number;
    added_this_cycle: number;
    pending_cancellation: number;
    pending_invitation: number;
    active_this_cycle: number;
    inactive_this_cycle: number;
  };
  seat_management_setting: string;
  public_code_suggestions: string;
}

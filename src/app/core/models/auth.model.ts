export interface GitHubUser {
  login: string;
  id: number;
  avatar_url: string;
  name: string;
  email: string;
  company?: string;
}

export interface GitHubOrganization {
  login: string;
  id: number;
  avatar_url: string;
  description?: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: GitHubUser | null;
  organizations: GitHubOrganization[];
  selectedOrg: GitHubOrganization | null;
}

export interface TokenValidation {
  valid: boolean;
  scopes: string[];
  hasRequiredScopes: boolean;
  missingScopes?: string[];
}

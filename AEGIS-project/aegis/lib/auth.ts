import type { User } from '@supabase/supabase-js';
import type { ReporterRole, UserSession } from './types';
import { getSupabaseClient } from './supabase';

const reporterRoles: ReporterRole[] = ['Student', 'Faculty', 'Staff', 'Researcher'];

export function authUserToSession(user: User): UserSession {
  const metadata = user.user_metadata ?? {};
  const selectedRole = metadata.reporter_role as ReporterRole | undefined;

  return {
    id: user.id,
    name: user.is_anonymous
      ? 'Anonymous Complainant'
      : typeof metadata.full_name === 'string' ? metadata.full_name : user.email ?? 'Complainant',
    email: user.email ?? '',
    role: 'student',
    isAnonymous: user.is_anonymous ?? false,
    reporterRole: selectedRole && reporterRoles.includes(selectedRole) ? selectedRole : 'Student',
    department: typeof metadata.department === 'string' ? metadata.department : 'General Campus',
    designation: 'Institutional Complainant',
    institution: 'Crestview Institute of Higher Education',
    ssoProvider: 'Supabase Email/Password',
  };
}

export async function loadAuthUserSession(user: User): Promise<UserSession> {
  const { data: profile } = await getSupabaseClient()
    .from('users')
    .select('id, full_name, email, role, department, designation, institution, sso_provider')
    .eq('auth_id', user.id)
    .maybeSingle();

  if (!profile) return authUserToSession(user);

  return {
    ...authUserToSession(user),
    id: profile.id,
    name: profile.full_name,
    email: user.is_anonymous ? '' : profile.email,
    role: profile.role,
    department: profile.department,
    designation: profile.designation ?? 'Institutional Complainant',
    institution: profile.institution ?? 'Crestview Institute of Higher Education',
    ssoProvider: profile.sso_provider ?? 'Supabase Email/Password',
  };
}

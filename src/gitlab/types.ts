export interface MergeRequest {
  id: number;
  iid: number;
  project_id: number;
  title: string;
  description: string;
  state: string;
  source_branch: string;
  target_branch: string;
  author: User;
  web_url: string;
}

export interface User {
  id: number;
  username: string;
  name: string;
  avatar_url: string;
}

export interface DiffResponse {
  old_path: string;
  new_path: string;
  a_mode: string;
  b_mode: string;
  new_file: boolean;
  renamed_file: boolean;
  deleted_file: boolean;
  diff: string;
}

export interface WebhookPayload {
  object_kind: string;
  event_type: string;
  user: User;
  project: {
    id: number;
    name: string;
    web_url: string;
  };
  object_attributes: {
    id: number;
    iid: number;
    title: string;
    description: string;
    source_branch: string;
    target_branch: string;
    state: string;
    action: string;
    url: string;
  };
}

export interface NotePosition {
  base_sha: string;
  start_sha: string;
  head_sha: string;
  old_path: string;
  new_path: string;
  position_type: 'text';
  old_line?: number;
  new_line: number;
}

export interface CreateNoteOptions {
  body: string;
  position?: NotePosition;
}

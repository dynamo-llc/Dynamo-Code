import { vector } from '../vector';
import { Message } from '../api';

export interface ChatType {
  sessionId: string;
  name: string;
  messages: Message[];
  vector?: vector | null; // Add vector configuration to chat state
  resolvedvector?: vector | null; // Add resolved vector with parameter values rendered to chat state
  vectorParameterValues?: Record<string, string> | null; // Add vector parameters to chat state
}

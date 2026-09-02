import type { ConnectionResult } from '@/types';

/**
 * Shared state shapes for the admin server actions.
 *
 * These live outside `actions.ts` because a `"use server"` module may only
 * export async functions — a plain object constant there is a build error.
 */

export interface ActionState {
  status: 'idle' | 'success' | 'error';
  message: string;
}

export const IDLE: ActionState = { status: 'idle', message: '' };

export interface TestConnectionState extends ActionState {
  result: ConnectionResult | null;
}

export const TEST_IDLE: TestConnectionState = { status: 'idle', message: '', result: null };

import type { IdeaStep } from "./ideas";

/** Everything the partner sees. Nothing editable, and no secrets. */
export type ShareView = {
  name: string;
  ageMonths: number;
  /** Labels of the skills the baby is into now. */
  skills: string[];
  /** The latest idea shown, with its steps. */
  idea: { title: string; objects: string[]; steps: IdeaStep[]; worked: boolean } | null;
};

/** The path of the partner link for a share secret. */
export const sharePath = (secret: string) => `/j/${secret}`;

/** The path that restores the baby on a new phone. The secret is in the part after # so servers never see it. */
export const restorePath = (ownerSecret: string) => `/restore#${ownerSecret}`;

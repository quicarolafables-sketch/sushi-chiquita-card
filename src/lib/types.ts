export interface CycleStampDTO {
  stampNum: number;
  createdAt: string;
}

export interface StampEventDTO {
  id: string;
  type: "STAMP" | "REDEEM_MID" | "REDEEM";
  stampNum: number;
  createdAt: string;
}

export interface PublicCardDTO {
  token: string;
  clientName: string;
  stamps: number;
  midRewardClaimed: boolean;
  completedCards: number;
  createdAt: string;
  updatedAt: string;
  cycleStamps: CycleStampDTO[];
}

export interface AdminCardDTO extends PublicCardDTO {
  contact: string | null;
  recentEvents: StampEventDTO[];
}

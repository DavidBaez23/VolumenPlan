export interface PlanItem {
  uid: string;
  exerciseId: string;
  sets: number;
}

export interface Session {
  id: string;
  name: string;
  day: string;
  items: PlanItem[];
}

export interface Plan {
  version: 1;
  title: string;
  sessions: Session[];
}

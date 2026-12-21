export type ListItem = {
  id: number;
  title: string;
};

export type ParsedList = {
  items: ListItem[];
  skipped: number;
};

export type ParsedResult<T> = {
  items: T[];
  skipped: number;
};

export type Site = {
  id: number;
  name: string;
};

export type WalkingPreferences = {
  walkingMinutes: number;
};

export type SavedSite = Site & WalkingPreferences;

type OnTime = {
  kind: "on-time";
};

type Delayed = {
  kind: "delayed";
  delayMinutes: number;
};

type Cancelled = {
  kind: "cancelled";
};

export type DepartureStatus = OnTime | Delayed | Cancelled;

export type Departure = {
  destination: string;
  lineNumber: string;
  transportMode: string;
  scheduledTime: number;
  expectedTime: number;
  status: DepartureStatus;
};

type Catch = {
  kind: "catch";
  marginMinutes: number;
};

type Rush = {
  kind: "rush";
  marginMinutes: number;
};

type Miss = {
  kind: "miss";
  marginMinutes: number;
};

export type CatchResult = Catch | Rush | Miss | Cancelled;

export type DepartureTiming = Readonly<
  Pick<Departure, "expectedTime" | "status">
>;

export type DepartureWithCatch = Departure & {
  catchResult: CatchResult;
};

export interface InstanceSummary {
  id: string;
  image: string;
  name: string;
  status: string;
}

export interface InstanceStats {
  cpu: string;
  mem: string;
}

export interface InstanceLogs {
  logs: string[];
}



export interface ActivityLog {
  accountId: string;
  accountType: "USER" | "MERCHANT" | "ADMIN";
  method: string;
  route: string;
  statusCode: number;
  outcome: "SUCCESS" | "FAILURE";
  timestamp: Date;
}
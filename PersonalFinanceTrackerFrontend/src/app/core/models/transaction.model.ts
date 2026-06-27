export interface Transaction {
  id: number;
  title: string;
  date: string;
  description?: string;
  category: string;
  type: string;
  amount: number;
}
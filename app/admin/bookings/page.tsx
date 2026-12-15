import { AdminOperations, type OperationsQuery } from "../operations";

export default function Page({ searchParams }: { searchParams: Promise<OperationsQuery> }) {
  return <AdminOperations area="bookings" searchParams={searchParams} />;
}

import App from "@/components/App";
import { listReviews } from "@/lib/db";

// Reviews come from the database (owner adds genuine ones in the
// dashboard), so the homepage renders per-request.
export const dynamic = "force-dynamic";

export default function Page() {
  return <App reviews={listReviews()} />;
}

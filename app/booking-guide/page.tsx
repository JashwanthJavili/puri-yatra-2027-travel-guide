import type { Metadata } from "next";
import BookingView, { BOOKING_TITLE } from "@/components/pages/BookingView";

export const metadata: Metadata = { title: BOOKING_TITLE.en };

export default function Page() {
  return <BookingView lang="en" />;
}

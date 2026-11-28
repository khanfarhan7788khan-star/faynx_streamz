import WatchPartyRoomClient from "@/components/WatchPartyRoomClient";

export default async function WatchPartyRoomPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  return <WatchPartyRoomClient code={code} />;
}

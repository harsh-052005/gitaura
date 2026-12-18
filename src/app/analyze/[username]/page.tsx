import Single from "@/components/Report";
import { Search } from "@/components/Common";
type Props = { params: Promise<{ username: string }> };
export async function generateMetadata({ params }: Props) {
  return { title: "@" + (await params).username + " · GitAura" };
}
export default async function Page({ params }: Props) {
  return (
    <section>
      <Search />
      <Single key={(await params).username} user={(await params).username} />
    </section>
  );
}

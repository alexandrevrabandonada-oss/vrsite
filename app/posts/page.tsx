export const dynamic = "force-dynamic";

import ClientGrid from "./ClientGrid";

export const metadata = {
  title: "Posts",
  description: "Publicações mais recentes",
};

export default function PostsPage() {
  // Nada de fetch no servidor; o ClientGrid carrega no browser
  return <ClientGrid />;
}

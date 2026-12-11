import { DocsSidebar } from "@/components/site/docs-sidebar";
import { Footer } from "@/components/site/footer";
import { SiteHeader } from "@/components/site/site-header";
import { getNavTree } from "@/lib/docs-nav";

/**
 * Docs frame (Figma Application docs pages): the Docs header, then the 272px sidebar on `material/bar` (sticky, so it
 * keeps the bar blur) beside the page above 1024px; up to 1024px the sidebar lives in the header's drawer.
 */
export default function DocsLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <SiteHeader variant="docs" />
      <div className="flex">
        <aside className="sticky top-16 hidden h-[calc(100dvh-4rem)] w-68 shrink-0 overflow-y-auto overscroll-contain border-r border-line bg-material-bar px-5 pt-6 pb-8 backdrop-blur-bar wide:block">
          <DocsSidebar groups={getNavTree()} />
        </aside>
        <div className="min-w-0 flex-1">{children}</div>
      </div>
      <Footer />
    </>
  );
}

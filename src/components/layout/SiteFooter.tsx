import { Link } from "@tanstack/react-router";
import { Compass } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="border-t border-border bg-surface">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between">
        <div className="max-w-sm">
          <div className="flex items-center gap-2.5">
            <span className="gradient-primary flex size-8 items-center justify-center rounded-lg text-primary-foreground">
              <Compass className="size-4" />
            </span>
            <span className="font-display text-base font-semibold">IndoorNav</span>
          </div>
          <p className="mt-3 text-sm text-muted-foreground">
            Wayfinding inside campuses, malls, hospitals and offices — room by room, floor by
            floor.
          </p>
        </div>

        <div className="flex gap-10 text-sm">
          <div className="flex flex-col gap-2">
            <span className="font-medium">Product</span>
            <Link to="/buildings" className="text-muted-foreground hover:text-foreground">
              Buildings
            </Link>
            <Link to="/admin" className="text-muted-foreground hover:text-foreground">
              Admin dashboard
            </Link>
          </div>
          <div className="flex flex-col gap-2">
            <span className="font-medium">Coverage</span>
            <span className="text-muted-foreground">Campuses & schools</span>
            <span className="text-muted-foreground">Malls & hospitals</span>
          </div>
        </div>
      </div>
      <div className="border-t border-border py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} IndoorNav. Sample indoor maps for demonstration.
      </div>
    </footer>
  );
}

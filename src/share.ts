import { buildLink } from "@/link";
import type { ConfigState } from "@/store/modules/config";
import { useLanguageStore } from "@/store/modules/language";
import { useTimerStore } from "@/store/modules/timer";

// The link of the room as the screen shows it, with the countdown of the tab.
export function roomLink({ title, subtitle, song }: ConfigState) {
  const { texts } = useLanguageStore();
  return buildLink(
    new URL(import.meta.env.BASE_URL, location.origin),
    {
      title: title ?? texts.defaultTitle,
      subtitle: subtitle ?? texts.defaultSubtitle,
      song
    },
    useTimerStore().endsAt
  );
}

// False when the browser does not let the page copy: show the link instead.
export async function copy(link: string) {
  try {
    await navigator.clipboard.writeText(link);
    return true;
  } catch {
    return false;
  }
}

// False when the browser has no sharing of the system, or it did not work.
export async function shareWithSystem(link: string) {
  if (!navigator.share) return false;
  try {
    await navigator.share({ url: link });
    return true;
  } catch (error) {
    // The user closed it, which is not a failure.
    return error instanceof DOMException && error.name === "AbortError";
  }
}

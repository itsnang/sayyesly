"use client";

import { useMemo, type ReactNode } from "react";
import { FormProvider } from "react-hook-form";
import { Button, Note } from "@/components/shared/ui";
import { StudioSection } from "../../../enums";
import { BoothHandoffStatus, useBoothHandoff, type BoothHandoffState } from "../../../hooks/use-booth-handoff";
import type { InviteFormValues } from "../../../schemas";
import type { ThemeChoice } from "../../../server/theme-choices";
import { useStudio } from "../../../stores/studio-store";
import { inviteTitle } from "../../../utils";
import { withExample } from "../../../utils/example";
import { hasPaidPerks, invitePerkAccess } from "../../../utils/theme-perks";
import { ExtrasSection } from "./extras-section";
import { PreviewSheet } from "./live-preview";
import { QuestionFields, ThemeSection } from "./main-fields";
import { OccasionPresets } from "./occasion-presets";
import { StudioPerksProvider, type StudioPerksValue } from "./photos-field";
import { PlanSection } from "./plan-section";
import { ShareDrawer } from "./share-drawer";
import { ExampleTag, StudioCanvas } from "./studio-canvas";
import { PrimaryAction, SaveStatus, StudioHeader } from "./studio-header";
import { useInviteForm } from "./use-invite-form";
import { WhenSection } from "./when-section";

type InviteEditorProps = {
  inviteId: string | null;
  defaults: InviteFormValues;
  answered: boolean;
  themes: ThemeChoice[];
  uploadsEnabled: boolean;
  /** Opened via `/booth` handoff (`?from=booth`) to auto-attach a pending photostrip */
  fromBooth?: boolean | undefined;
  /** The Share drawer's content (link, group chats); only for saved invites */
  share?: ReactNode;
  /** Shown at the very end of the settings, e.g. deleting the invite */
  footer?: ReactNode;
  /** A one-off notice above the question, e.g. a duplicated Invite's Theme changing */
  notice?: ReactNode;
};

function BoothHandoffNotice({ state }: { state: BoothHandoffState }) {
  if (state.status === BoothHandoffStatus.Idle) return null;
  if (state.status === BoothHandoffStatus.Attaching) {
    return <Note tone="info">Attaching your photostrip…</Note>;
  }
  if (state.status === BoothHandoffStatus.Attached) {
    return <Note tone="ok">Photostrip attached from the booth.</Note>;
  }
  if (state.status === BoothHandoffStatus.UploadsDisabled) {
    return (
      <Note tone="warn">
        Photo uploads aren&apos;t enabled right now, so your photostrip couldn&apos;t attach automatically. Save it from the booth or paste an image link in Extras.
      </Note>
    );
  }
  return <Note tone="error">Couldn&apos;t attach your photostrip: {state.message}</Note>;
}

/**
 * The invite studio: the live invite on a canvas (phone or desktop) and one
 * column of settings beside it. The question is always open; every optional
 * section is a single line with its current value until you open it.
 * Its screen state (sections, device, drawers, checkout) is the studio store's;
 * render it inside StudioStoreProvider. Each part reads the form through
 * React Hook Form's context; this only lays them out.
 */
export function InviteEditor({ inviteId, defaults, answered, themes, uploadsEnabled, fromBooth, share, footer, notice }: InviteEditorProps) {
  const { form, values, isNew, content, lockedTheme, unlock, submit, serverError, saved } = useInviteForm({ inviteId, defaults, answered, themes });
  const previewOpen = useStudio((s) => s.previewOpen);
  const setPreviewOpen = useStudio((s) => s.setPreviewOpen);
  const revealSections = useStudio((s) => s.revealSections);
  const boothHandoff = useBoothHandoff({
    enabled: isNew && !answered,
    fromBooth,
    uploadsEnabled,
    onAttached: (imageUrl) => {
      form.setValue("imageUrl", imageUrl, { shouldDirty: true, shouldValidate: true });
      revealSections([StudioSection.Extras]);
    },
  });

  // The preview fills what's still empty from the Theme's example, so the Creator sees what it can hold.
  const preview = useMemo(() => withExample(values, content), [values, content]);
  const studioPerks = useMemo<StudioPerksValue>(() => {
    const existing = isNew
      ? null
      : {
          themeId: defaults.themeId,
          hasPlanPhotos: defaults.planPhotos.some((p) => p.url.trim() !== ""),
          hasSong: defaults.songUrl.trim() !== "",
        };
    const selectedTheme = themes.find((t) => t.id === values.themeId);
    const access = invitePerkAccess(
      selectedTheme ? { id: selectedTheme.id, priceCents: selectedTheme.priceCents } : (values.themeId ?? ""),
      existing,
    );
    const suggestedPaidTheme = themes.find((t) => hasPaidPerks(t) && t.usable) ?? themes.find((t) => hasPaidPerks(t)) ?? null;
    return {
      access,
      answered,
      suggestedPaidTheme,
      onSwitchToPaidTheme: () => {
        if (suggestedPaidTheme && !answered) form.setValue("themeId", suggestedPaidTheme.id, { shouldDirty: true });
      },
      onUnlockPaidTheme: () => {
        if (suggestedPaidTheme && !answered) unlock(suggestedPaidTheme);
      },
    };
  }, [answered, defaults.planPhotos, defaults.songUrl, defaults.themeId, form, isNew, themes, unlock, values.themeId]);
  const exampleTag = preview.filled.length > 0 ? <ExampleTag filled={preview.filled} /> : null;
  const title = isNew ? "New invite" : inviteTitle(values.recipientName ?? "", values.question ?? "");
  const action = <PrimaryAction isNew={isNew} lockedTheme={lockedTheme} onUnlock={unlock} />;

  return (
    <FormProvider {...form}>
      <div className="flex min-h-dvh flex-col bg-white lg:h-dvh">
        <StudioHeader title={title} canShare={!!share} status={<SaveStatus serverError={serverError} saved={saved} isNew={isNew} />} action={action} />

        <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
          <StudioCanvas values={preview.values} lockedTheme={lockedTheme} onUnlock={unlock} note={exampleTag} />

          <form
            id="invite-form"
            onSubmit={submit}
            noValidate
            className="min-w-0 flex-1 pb-24 lg:order-first lg:w-[400px] lg:flex-none lg:overflow-y-auto lg:border-r lg:border-ink/10 lg:pb-0"
          >
            {notice && <div className="px-5 pt-5">{notice}</div>}
            {boothHandoff.status !== BoothHandoffStatus.Idle && (
              <div className="px-5 pt-5">
                <BoothHandoffNotice state={boothHandoff} />
              </div>
            )}
            {answered && (
              <div className="px-5 pt-5">
                <Note>They&apos;ve answered, so the question, times and theme are locked. You can still change the plan.</Note>
              </div>
            )}
            {!answered && <OccasionPresets themes={themes} />}
            <QuestionFields content={content} answered={answered} />
            <ThemeSection themes={themes} savedThemeId={isNew ? "" : defaults.themeId} answered={answered} onUnlock={unlock} />
            {/* Right after the Theme, which decides whether there's a note or picture at all */}
            <StudioPerksProvider value={studioPerks}>
              <ExtrasSection content={content} uploadsEnabled={uploadsEnabled} />
              <PlanSection content={content} uploadsEnabled={uploadsEnabled} />
            </StudioPerksProvider>
            <WhenSection content={content} answered={answered} />
            {footer && <div className="border-t border-ink/10 px-5 py-6">{footer}</div>}
          </form>
        </div>

        {/* Phones: preview and the main action stay in reach */}
        <div className="fixed inset-x-0 bottom-0 z-30 flex gap-2 border-t border-ink/10 bg-white/95 px-4 py-3 backdrop-blur lg:hidden">
          <Button variant="secondary" className="flex-1" onClick={() => setPreviewOpen(true)}>
            Preview
          </Button>
          <div className="flex-[2] [&>button]:w-full [&>button]:py-2.5 [&>button]:text-[14px]">{action}</div>
        </div>

        {previewOpen && <PreviewSheet values={preview.values} note={exampleTag} onClose={() => setPreviewOpen(false)} />}
        {share && <ShareDrawer>{share}</ShareDrawer>}
      </div>
    </FormProvider>
  );
}

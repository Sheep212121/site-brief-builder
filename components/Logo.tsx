export const STUDIO_NAME = process.env.NEXT_PUBLIC_STUDIO_NAME?.trim() || "D.M studio";

export function Logo() {
  return (
    <span className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
      <span aria-hidden className="grid size-7 place-items-center rounded-lg bg-primary text-primary-ink">
        <span className="grid grid-cols-2 gap-[3px]">
          <span className="size-[5px] rounded-[1.5px] bg-current" />
          <span className="size-[5px] rounded-[1.5px] bg-current opacity-60" />
          <span className="col-span-2 h-[5px] rounded-[1.5px] bg-current opacity-80" />
        </span>
      </span>
      {STUDIO_NAME}
    </span>
  );
}

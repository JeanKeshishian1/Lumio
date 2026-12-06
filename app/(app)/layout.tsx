/** The frame around every signed-in screen. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <main
      id="main"
      className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-5 py-8 md:max-w-2xl md:px-8 md:py-10"
    >
      {children}
    </main>
  );
}

/** ゲームのテキストウィンドウ風のメッセージ */
export function SystemMessage({ children }: { children: React.ReactNode }) {
  return (
    <div className="animate-pop-in rounded-lg border-4 border-double border-border bg-white px-3 py-2 font-dot">
      {children}
    </div>
  );
}

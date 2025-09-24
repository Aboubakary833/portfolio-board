import Image from "next/image";

function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-muted flex min-h-svh w-screen items-center justify-center">
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="mx-auto rounded-2xl p-2 dark:bg-white">
          <Image src="/logo.svg" alt="PortBoard logo" width={50} height={50} />
        </div>
        {children}
      </div>
    </div>
  );
}

export default AuthLayout;

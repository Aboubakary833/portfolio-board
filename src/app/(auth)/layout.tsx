function AuthLayout({ children }: { children: React.ReactNode }) {
	return (
		<div className="w-screen min-h-svh flex items-center justify-center bg-muted">
			{children}
		</div>
	);
}

export default AuthLayout;

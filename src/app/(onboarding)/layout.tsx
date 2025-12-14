export default function OnboardingLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="min-h-screen bg-indigo-50 font-sans flex flex-col justify-center items-center p-4">
            <div className="w-full max-w-4xl">
                {children}
            </div>
        </div>
    );
}

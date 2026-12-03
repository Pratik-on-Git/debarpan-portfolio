import AuthStatusCard from "@/components/Application/Auth/AuthStatusCard"

export default function AuthNotFound() {
    return <AuthStatusCard status={404} title="Page not found" description="This sign-in page doesn't exist." />
}

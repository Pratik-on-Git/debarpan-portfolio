import Footer from "@/components/Application/Website/Footer"
import GridOverlay from "@/components/Application/Website/GridOverlay"
import Header from "@/components/Application/Website/Header"

// Public portfolio chrome on the design's #EBEBEB canvas. Static: nothing
// here reads request data, so every portfolio page prerenders.
export default function WebsiteLayout({ children }: LayoutProps<"/">) {
    return (
        <div className="flex flex-1 flex-col bg-pf-canvas">
            <Header />
            <main id="main-content" tabIndex={-1} className="flex-1 outline-none">
                {children}
            </main>
            <Footer />
            <GridOverlay />
        </div>
    )
}

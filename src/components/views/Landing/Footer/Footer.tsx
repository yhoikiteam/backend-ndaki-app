const Footer = () => {
    return (
        <footer className="container mx-auto">
            <div className="w-full border-t border-outline-variant bg-surface-container-low grid grid-cols-1 md:grid-cols-12 gap-gutter px-margin-mobile md:px-margin-desktop py-12">
                <div className="md:col-span-4 space-y-6">
                    <div className="font-headline-md text-headline-md text-on-surface font-bold tracking-tighter">NDAKI</div>
                    <p className="font-data-mono text-label-caps text-on-surface-variant">MISSION-CRITICAL PRECISION FOR EXPLORERS.</p>
                    <div className="font-data-mono text-[10px] text-primary">
                        LOC: 107.6098° E, 6.9175° S <br />
                        UPTIME: 365:12:04:11
                    </div>
                </div>
                <div className="md:col-span-2 space-y-4">
                    <h6 className="font-data-mono text-label-caps font-bold text-on-surface">OPERATIONS</h6>
                    <ul className="font-data-mono text-xs space-y-2 text-on-surface-variant">
                        <li><a className="hover:text-primary transition-all" href="#">Privacy Protocol</a></li>
                        <li><a className="hover:text-primary transition-all" href="#">Terms of Service</a></li>
                        <li><a className="hover:text-primary transition-all" href="#">Telemetry Data</a></li>
                        <li><a className="hover:text-primary transition-all" href="#">Support</a></li>
                    </ul>
                </div>
                <div className="md:col-span-2 space-y-4">
                    <h6 className="font-data-mono text-label-caps font-bold text-on-surface">SYSTEMS</h6>
                    <ul className="font-data-mono text-xs space-y-2 text-on-surface-variant">
                        <li><a className="hover:text-primary transition-all" href="#">Offline Engine</a></li>
                        <li><a className="hover:text-primary transition-all" href="#">Sentinel AI</a></li>
                        <li><a className="hover:text-primary transition-all" href="#">Vector Pipeline</a></li>
                        <li><a className="hover:text-primary transition-all" href="#">API Access</a></li>
                    </ul>
                </div>
                <div className="md:col-span-4 space-y-4">
                    <h6 className="font-data-mono text-label-caps font-bold text-on-surface">STATUS FEED</h6>
                    <div className="p-4 border border-outline-variant bg-background/50 rounded space-y-3">
                        <div className="flex items-center gap-2">
                            <span className="w-2 h-2 bg-gps-lime rounded-full"></span>
                            <span className="font-data-mono text-[10px]">ALL SYSTEMS OPERATIONAL</span>
                        </div>
                        <div className="flex items-center gap-2 opacity-50">
                            <span className="w-2 h-2 bg-outline rounded-full"></span>
                            <span className="font-data-mono text-[10px]">NEXT SYNC IN 04:59s</span>
                        </div>
                    </div>
                    <p className="font-data-mono text-[10px] text-on-surface-variant mt-4 opacity-50">© 2026 NDAKI OS. NO DECORATION. ONLY DATA.</p>
                </div>
            </div>
        </footer>
    )
}

export default Footer
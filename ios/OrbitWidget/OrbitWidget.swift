/**
 * Orbit iOS Widget - WidgetKit Implementation
 * 
 * Supports: Small, Medium, Lock Screen widgets
 * Real-time photo updates via App Groups + Background Refresh
 */

import WidgetKit
import SwiftUI
import Intents

// MARK: - Timeline Entry
struct OrbitEntry: TimelineEntry {
    let date: Date
    let imageData: Data?
    let senderName: String
    let caption: String?
    let widgetStyle: String
}

// MARK: - Timeline Provider
struct OrbitProvider: TimelineProvider {
    
    func placeholder(in context: Context) -> OrbitEntry {
        OrbitEntry(
            date: Date(),
            imageData: nil,
            senderName: "Your bestie",
            caption: "Waiting for photos...",
            widgetStyle: "minimal"
        )
    }
    
    func getSnapshot(in context: Context, completion: @escaping (OrbitEntry) -> ()) {
        let entry = getLatestEntry()
        completion(entry)
    }
    
    func getTimeline(in context: Context, completion: @escaping (Timeline<OrbitEntry>) -> ()) {
        let entry = getLatestEntry()
        // Refresh every 15 minutes
        let nextUpdate = Calendar.current.date(byAdding: .minute, value: 15, to: Date())!
        let timeline = Timeline(entries: [entry], policy: .after(nextUpdate))
        completion(timeline)
    }
    
    private func getLatestEntry() -> OrbitEntry {
        let defaults = UserDefaults(suiteName: "group.com.orbit.widget")
        let imageData = defaults?.data(forKey: "latestImageData")
        let senderName = defaults?.string(forKey: "latestSender") ?? "Friend"
        let caption = defaults?.string(forKey: "latestCaption")
        let widgetStyle = defaults?.string(forKey: "widgetStyle") ?? "minimal"
        
        return OrbitEntry(
            date: Date(),
            imageData: imageData,
            senderName: senderName,
            caption: caption,
            widgetStyle: widgetStyle
        )
    }
}

// MARK: - Widget Views
struct OrbitWidgetView: View {
    var entry: OrbitEntry
    @Environment(\.widgetFamily) var family
    
    var body: some View {
        switch family {
        case .systemSmall:
            SmallWidgetView(entry: entry)
        case .systemMedium:
            MediumWidgetView(entry: entry)
        case .accessoryCircular:
            LockScreenWidgetView(entry: entry)
        default:
            SmallWidgetView(entry: entry)
        }
    }
}

struct SmallWidgetView: View {
    let entry: OrbitEntry
    
    var body: some View {
        ZStack {
            // Background
            if let imageData = entry.imageData,
               let uiImage = UIImage(data: imageData) {
                Image(uiImage: uiImage)
                    .resizable()
                    .aspectRatio(contentMode: .fill)
            } else {
                LinearGradient(
                    gradient: Gradient(colors: [
                        Color(hex: "FFF0ED"),
                        Color(hex: "F3EEFF")
                    ]),
                    startPoint: .topLeading,
                    endPoint: .bottomTrailing
                )
            }
            
            // Overlay
            VStack {
                Spacer()
                HStack {
                    VStack(alignment: .leading, spacing: 2) {
                        Text(entry.senderName)
                            .font(.system(size: 11, weight: .medium))
                            .foregroundColor(.white)
                            .shadow(radius: 2)
                        if let caption = entry.caption {
                            Text(caption)
                                .font(.system(size: 9))
                                .foregroundColor(.white.opacity(0.8))
                        }
                    }
                    Spacer()
                    Text("○")
                        .font(.system(size: 12, weight: .light))
                        .foregroundColor(.white.opacity(0.6))
                }
                .padding(12)
                .background(
                    LinearGradient(
                        gradient: Gradient(colors: [.clear, .black.opacity(0.4)]),
                        startPoint: .top,
                        endPoint: .bottom
                    )
                )
            }
        }
        .clipShape(RoundedRectangle(cornerRadius: 20, style: .continuous))
    }
}

struct MediumWidgetView: View {
    let entry: OrbitEntry
    
    var body: some View {
        HStack(spacing: 0) {
            // Image
            if let imageData = entry.imageData,
               let uiImage = UIImage(data: imageData) {
                Image(uiImage: uiImage)
                    .resizable()
                    .aspectRatio(contentMode: .fill)
                    .frame(maxWidth: .infinity)
            } else {
                Color(hex: "F3EEFF")
                    .frame(maxWidth: .infinity)
            }
            
            // Info panel
            VStack(alignment: .leading, spacing: 8) {
                Text("○ Orbit")
                    .font(.system(size: 10, weight: .medium))
                    .foregroundColor(.secondary)
                
                Spacer()
                
                Text(entry.senderName)
                    .font(.system(size: 14, weight: .semibold))
                
                if let caption = entry.caption {
                    Text(caption)
                        .font(.system(size: 11))
                        .foregroundColor(.secondary)
                }
                
                Spacer()
                
                Text("just now")
                    .font(.system(size: 9))
                    .foregroundColor(.secondary.opacity(0.7))
            }
            .padding(14)
            .frame(maxWidth: .infinity, alignment: .leading)
        }
        .clipShape(RoundedRectangle(cornerRadius: 20, style: .continuous))
    }
}

struct LockScreenWidgetView: View {
    let entry: OrbitEntry
    
    var body: some View {
        ZStack {
            if let imageData = entry.imageData,
               let uiImage = UIImage(data: imageData) {
                Image(uiImage: uiImage)
                    .resizable()
                    .aspectRatio(contentMode: .fill)
            } else {
                Circle()
                    .fill(.ultraThinMaterial)
                    .overlay(
                        Text("○")
                            .font(.system(size: 16, weight: .light))
                    )
            }
        }
        .clipShape(Circle())
    }
}

// MARK: - Widget Configuration
@main
struct OrbitWidget: Widget {
    let kind: String = "OrbitWidget"
    
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: OrbitProvider()) { entry in
            OrbitWidgetView(entry: entry)
        }
        .configurationDisplayName("Orbit")
        .description("See live photos from your people")
        .supportedFamilies([.systemSmall, .systemMedium, .accessoryCircular])
    }
}

// MARK: - Color Extension
extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 6:
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (255, 0, 0, 0)
        }
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue: Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}

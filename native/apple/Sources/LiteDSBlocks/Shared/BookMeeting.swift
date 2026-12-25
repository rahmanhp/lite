import LiteDS
import LiteDSComponents
import SwiftUI

/// What people booked in ``LiteBookMeetingBlock``.
public struct LiteMeetingBooking {
  public var day: Date
  public var time: String
  public var name: String
  public var email: String
  public var guests: [String]
  public var notes: String

  public init(day: Date, time: String, name: String, email: String, guests: [String], notes: String) {
    self.day = day
    self.time = time
    self.name = name
    self.email = email
    self.guests = guests
    self.notes = notes
  }
}

/// The words of ``LiteBookMeetingBlock``. The defaults are an example: replace them with your own.
public struct LiteBookMeetingContent {
  public var host = "Ana Putri"
  public var title = "Meet the design team"
  public var text = "Show us what you are working on, and we help you with the next step."
  public var length = "30 minutes"
  public var place = "Video call"
  public var zone = "Jakarta time, GMT+7"
  public var day = "Day"
  public var pick = "Pick a time"
  public var noTimes = "No free time on this day. Try another one."
  public var back = "Other time"
  public var name = "Your name"
  public var email = "Email"
  public var guests = "Guests"
  public var guestsHint = "Email addresses, press Return after each."
  public var notes = "What do you want to talk about?"
  public var book = "Book this time"
  public var booked = "It is in the calendar"
  public var bookedText: (_ email: String) -> String = { "The invitation is on its way to \($0)." }
  public var change = "Change the time"

  public init() {
    #if os(macOS)
    back = "Other Time"
    book = "Book This Time"
    change = "Change the Time"
    #endif
  }
}

/// Book a meeting in two steps: a day with its free times, then who comes.
public struct LiteBookMeetingBlock: View {
  @State private var name = ""
  @State private var email = ""
  @State private var guests: [String] = []
  @State private var notes = ""
  @State private var isBooked = false
  @State private var day: Date
  @State private var time: String?
  let times: (_ day: Date) -> [String]
  let content: LiteBookMeetingContent
  let onBook: (_ booking: LiteMeetingBooking) -> Void

  /// - Parameters:
  ///   - day: the day that is chosen first. Earlier days than today can't be chosen.
  ///   - time: the time that is chosen first, or nil to start with the calendar.
  ///   - times: the free times of a day, such as "9:30".
  public init(
    day: Date = Date(),
    time: String? = nil,
    times: @escaping (_ day: Date) -> [String],
    content: LiteBookMeetingContent = LiteBookMeetingContent(),
    onBook: @escaping (_ booking: LiteMeetingBooking) -> Void
  ) {
    _day = State(initialValue: day)
    _time = State(initialValue: time)
    self.times = times
    self.content = content
    self.onBook = onBook
  }

  static func isEmail(_ text: String) -> Bool {
    text.trimmingCharacters(in: .whitespaces).range(of: #"^[^@ ]+@[^@ ]+\.[^@ ]+$"#, options: .regularExpression) != nil
  }

  private func trimmed(_ text: String) -> String { text.trimmingCharacters(in: .whitespacesAndNewlines) }

  private var moment: String { "\(day.formatted(.dateTime.weekday(.wide).day().month(.wide))), \(time ?? "")" }

  public var body: some View {
    GeometryReader { space in
      ScrollView {
        Group {
          if isBooked {
            booked
          } else if time != nil {
            guest
          } else {
            choice(isWide: space.size.width >= 600)
          }
        }
        .foregroundStyle(LiteTokens.Color.fg)
        .padding(LiteTokens.Space.s6)
        .frame(maxWidth: time == nil ? 720 : 480)
        .frame(maxWidth: .infinity)
      }
    }
    .background(LiteTokens.Color.bg)
  }

  private func choice(isWide: Bool) -> some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s5) {
      VStack(alignment: .leading, spacing: LiteTokens.Space.s2) {
        Text(content.host).font(.callout.weight(.medium)).foregroundStyle(LiteTokens.Color.fgMuted)
        Text(content.title).font(.title2.weight(.semibold)).accessibilityAddTraits(.isHeader)
        Text(content.text).foregroundStyle(LiteTokens.Color.fgMuted)
        fact(content.length, "clock")
        fact(content.place, "video")
        fact(content.zone, "globe")
      }
      Divider().overlay(LiteTokens.Color.line)
      if isWide {
        HStack(alignment: .top, spacing: LiteTokens.Space.s8) {
          #if os(iOS)
            // The calendar takes any width it gets, down to nothing.
            calendar.frame(width: 320).fixedSize(horizontal: false, vertical: true)
          #else
            calendar.fixedSize()
          #endif
          freeTimes
        }
      } else {
        calendar
        freeTimes
      }
    }
  }

  private func fact(_ text: String, _ systemImage: String) -> some View {
    Label {
      Text(text)
    } icon: {
      Image(systemName: systemImage).foregroundStyle(LiteTokens.Color.fgMuted)
    }
    .font(.callout)
  }

  private var calendar: some View {
    DatePicker(content.day, selection: $day, in: Calendar.current.startOfDay(for: Date())..., displayedComponents: .date)
      .labelsHidden()
      .liteDatePicker(.graphical)
  }

  private var freeTimes: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s3) {
      VStack(alignment: .leading, spacing: 2) {
        Text(content.pick).font(.headline).accessibilityAddTraits(.isHeader)
        Text(day.formatted(.dateTime.weekday(.wide).day().month(.wide))).foregroundStyle(LiteTokens.Color.fgMuted)
      }
      let free = times(day)
      if free.isEmpty { Text(content.noTimes) }
      LazyVGrid(columns: [GridItem(.adaptive(minimum: 88), spacing: LiteTokens.Space.s2)], spacing: LiteTokens.Space.s2) {
        ForEach(free, id: \.self) { option in
          Button(option) { time = option }.buttonStyle(.lite(.bordered, fullWidth: true)).monospacedDigit()
        }
      }
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }

  private var guest: some View {
    VStack(alignment: .leading, spacing: LiteTokens.Space.s4) {
      HStack(alignment: .firstTextBaseline) {
        Text(moment).font(.headline).accessibilityAddTraits(.isHeader)
        Spacer()
        Button(content.back) { time = nil }.buttonStyle(.lite(.plain))
      }
      Field(label: content.name, text: $name)
      Field(label: content.email, text: $email).emailKeyboard()
      LiteTagInput(content.guests, tags: $guests, supportingText: content.guestsHint, isValid: Self.isEmail).emailKeyboard()
      Field(label: content.notes, text: $notes, lines: 3...6)
      Button(content.book) {
        onBook(
          LiteMeetingBooking(
            day: day,
            time: time ?? "",
            name: trimmed(name),
            email: trimmed(email),
            guests: guests,
            notes: trimmed(notes)
          )
        )
        isBooked = true
      }
      .buttonStyle(.lite(.filled, fullWidth: fillsWidth))
      .disabled(trimmed(name).isEmpty || !Self.isEmail(email))
    }
  }

  private var booked: some View {
    VStack(spacing: LiteTokens.Space.s2) {
      StateIcon(systemImage: "checkmark", color: LiteTokens.Color.success, background: LiteTokens.Color.successSubtle)
        .padding(.bottom, LiteTokens.Space.s2)
      Text(content.booked).font(.title2.weight(.semibold)).accessibilityAddTraits(.updatesFrequently)
      Text(moment)
      Text(content.bookedText(trimmed(email))).foregroundStyle(LiteTokens.Color.fgMuted)
      Button(content.change) {
        isBooked = false
        time = nil
      }
      .buttonStyle(.lite(.plain))
    }
    .multilineTextAlignment(.center)
    .padding(.vertical, LiteTokens.Space.s10)
  }
}

/// Buttons fill the width of an iPhone screen, not of a window.
#if os(iOS)
private let fillsWidth = true
#else
private let fillsWidth = false
#endif

private struct StateIcon: View {
  let systemImage: String
  var color = LiteTokens.Color.link
  var background = LiteTokens.Color.primarySubtle

  var body: some View {
    Image(systemName: systemImage)
      .font(.title.weight(.medium))
      .foregroundStyle(color)
      .frame(width: LiteTokens.Space.s16, height: LiteTokens.Space.s16)
      .background(background, in: RoundedRectangle(cornerRadius: LiteTokens.Radius.xl, style: .continuous))
      .accessibilityHidden(true)
  }
}

/// A text field with its name above it.
private struct Field: View {
  let label: String
  @Binding var text: String
  var prompt = ""
  var lines = 1...1

  var body: some View {
    let isLong = lines.upperBound > 1
    VStack(alignment: .leading, spacing: 6) {
      Text(label).font(.callout.weight(.medium)).foregroundStyle(LiteTokens.Color.fg).accessibilityHidden(true)
      TextField(label, text: $text, prompt: Text(prompt), axis: isLong ? .vertical : .horizontal)
        .lineLimit(lines)
        .labelsHidden()
        .padding(.vertical, isLong ? LiteTokens.Space.s2 : 0)
        .liteTextField()
    }
    .frame(maxWidth: .infinity, alignment: .leading)
  }
}

extension View {
  /// The keyboard for an email address on iOS.
  fileprivate func emailKeyboard() -> some View {
    #if os(iOS)
    textContentType(.emailAddress).keyboardType(.emailAddress).textInputAutocapitalization(.never)
    #else
    self
    #endif
  }
}

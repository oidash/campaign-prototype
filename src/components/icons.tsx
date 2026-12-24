import { HugeiconsIcon, type HugeiconsIconProps, type IconSvgElement } from "@hugeicons/react"
import {
  ArrowRight02Icon as HArrowRight02,
  MinusSignIcon as HMinusSign,
  Notification03Icon as HNotification03,
  Activity01Icon as HActivity01,
  Alert02Icon as HAlert02,
  AlertCircleIcon as HAlertCircle,
  Analytics01Icon as HAnalytics01,
  ArrowDown01Icon as HArrowDown01,
  ArrowLeft01Icon as HArrowLeft01,
  ArrowLeft02Icon as HArrowLeft02,
  ArrowRight01Icon as HArrowRight01,
  ArrowUp01Icon as HArrowUp01,
  ArrowUpRight01Icon as HArrowUpRight01,
  ArrowUp02Icon as HArrowUp02,
  AtIcon as HAt,
  Attachment01Icon as HAttachment01,
  BookmarkAdd01Icon as HBookmarkAdd01,
  Calendar03Icon as HCalendar03,
  Cancel01Icon as HCancel01,
  CancelCircleIcon as HCancelCircle,
  ChartIncreaseIcon as HChartIncrease,
  CheckListIcon as HCheckList,
  CheckmarkCircle02Icon as HCheckmarkCircle02,
  Clock01Icon as HClock01,
  ContactBookIcon as HContactBook,
  CreditCardIcon as HCreditCard,
  CursorPointer01Icon as HCursorPointer01,
  Delete02Icon as HDelete02,
  Edit02Icon as HEdit02,
  EyeIcon as HEye,
  File02Icon as HFile02,
  FileClockIcon as HFileClock,
  FileUploadIcon as HFileUpload,
  Files01Icon as HFiles01,
  FireIcon as HFire,
  FlashIcon as HFlash,
  GoogleDriveIcon as HGoogleDrive,
  GoogleSheetIcon as HGoogleSheet,
  Image01Icon as HImage01,
  InboxIcon as HInbox,
  InformationCircleIcon as HInformationCircle,
  LaptopIcon as HLaptop,
  LeftToRightListBulletIcon as HLeftToRightListBullet,
  LeftToRightListNumberIcon as HLeftToRightListNumber,
  Link01Icon as HLink01,
  Loading03Icon as HLoading03,
  Mail01Icon as HMail01,
  MailOpen01Icon as HMailOpen01,
  MailRemove01Icon as HMailRemove01,
  Megaphone01Icon as HMegaphone01,
  MoreHorizontalIcon as HMoreHorizontal,
  OmegaIcon as HOmega,
  PencilEdit02Icon as HPencilEdit02,
  PlayIcon as HPlay,
  PlusSignIcon as HPlusSign,
  QuoteUpIcon as HQuoteUp,
  RedoIcon as HRedo,
  RepeatIcon as HRepeat,
  Search01Icon as HSearch01,
  SentIcon as HSent,
  Settings01Icon as HSettings01,
  ShieldCheckIcon as HShieldCheck,
  SidebarLeftIcon as HSidebarLeft,
  SignatureIcon as HSignature,
  SourceCodeIcon as HSourceCode,
  SparklesIcon as HSparkles,
  SquareUnlock02Icon as HSquareUnlock02,
  Table01Icon as HTable01, Tag01Icon as HTag01,
  TestTube01Icon as HTestTube01,
  TextAlignCenterIcon as HTextAlignCenter,
  TextAlignLeftIcon as HTextAlignLeft,
  TextAlignRightIcon as HTextAlignRight,
  TextBoldIcon as HTextBold,
  TextClearIcon as HTextClear,
  TextColorIcon as HTextColor,
  TextIndentLessIcon as HTextIndentLess,
  TextIndentMoreIcon as HTextIndentMore,
  TextItalicIcon as HTextItalic,
  TextStrikethroughIcon as HTextStrikethrough,
  TextUnderlineIcon as HTextUnderline,
  Tick02Icon as HTick02,
  Timer02Icon as HTimer02,
  UndoIcon as HUndo,
  UserAdd01Icon as HUserAdd01,
  UserCheck01Icon as HUserCheck01,
  UserGroupIcon as HUserGroup,
  CursorHold02Icon as HCursorHold02,
  HelpCircleIcon as HHelpCircle,
  Invoice01Icon as HInvoice01,
  Logout03Icon as HLogout03,
  StarIcon as HStar,
  Sun03Icon as HSun03,
  TranslateIcon as HTranslate,
  UnfoldMoreIcon as HUnfoldMore,
  Wallet01Icon as HWallet01,
  WorkHistoryIcon as HWorkHistory,
  Xls01Icon as HXls01,
} from "@hugeicons/core-free-icons"

/** All icons are Hugeicons, the free set that reactbits.dev uses, with the same line: 1.8. */
export type IconType = (props: Omit<HugeiconsIconProps, "icon" | "ref">) => React.ReactNode
const icon =
  (shape: IconSvgElement): IconType =>
  (props) => <HugeiconsIcon {...props} icon={shape} strokeWidth={1.8} />

export const ActivityIcon = icon(HActivity01)
export const AlertCircleIcon = icon(HAlertCircle)
export const AlignCenterIcon = icon(HTextAlignCenter)
export const AlignLeftIcon = icon(HTextAlignLeft)
export const AlignRightIcon = icon(HTextAlignRight)
export const ArrowLeftIcon = icon(HArrowLeft02)
export const ArrowUpRightIcon = icon(HArrowUpRight01)
export const ArrowUpIcon = icon(HArrowUp02)
export const AtSignIcon = icon(HAt)
export const BaselineIcon = icon(HTextColor)
export const BoldIcon = icon(HTextBold)
export const BookUserIcon = icon(HContactBook)
export const BookmarkPlusIcon = icon(HBookmarkAdd01)
export const CalendarClockIcon = icon(HCalendar03)
export const ChartColumnIcon = icon(HAnalytics01)
export const CheckIcon = icon(HTick02)
export const ChevronDownIcon = icon(HArrowDown01)
export const ChevronLeftIcon = icon(HArrowLeft01)
export const ChevronRightIcon = icon(HArrowRight01)
export const ChevronUpIcon = icon(HArrowUp01)
export const CircleCheckIcon = icon(HCheckmarkCircle02)
export const ClockIcon = icon(HClock01)
export const CodeXmlIcon = icon(HSourceCode)
export const CreditCardIcon = icon(HCreditCard)
export const EllipsisIcon = icon(HMoreHorizontal)
export const EyeIcon = icon(HEye)
export const FileClockIcon = icon(HFileClock)
export const FileSpreadsheetIcon = icon(HXls01)
export const FileTextIcon = icon(HFile02)
export const FileUpIcon = icon(HFileUpload)
export const FilesIcon = icon(HFiles01)
export const FlameIcon = icon(HFire)
export const HardDriveIcon = icon(HGoogleDrive)
export const HistoryIcon = icon(HWorkHistory)
export const ImageIcon = icon(HImage01)
export const InboxIcon = icon(HInbox)
export const IndentDecreaseIcon = icon(HTextIndentLess)
export const IndentIncreaseIcon = icon(HTextIndentMore)
export const InfoIcon = icon(HInformationCircle)
export const ItalicIcon = icon(HTextItalic)
export const LaptopIcon = icon(HLaptop)
export const LinkIcon = icon(HLink01)
export const ListChecksIcon = icon(HCheckList)
export const ListIcon = icon(HLeftToRightListBullet)
export const ListOrderedIcon = icon(HLeftToRightListNumber)
export const MinusIcon = icon(HMinusSign)
export const BellIcon = icon(HNotification03)
export const ArrowRightIcon = icon(HArrowRight02)
export const LoaderIcon = icon(HLoading03)
export const LockOpenIcon = icon(HSquareUnlock02)
export const MailIcon = icon(HMail01)
export const MailCheckIcon = icon(HMailOpen01)
export const MailXIcon = icon(HMailRemove01)
export const MegaphoneIcon = icon(HMegaphone01)
export const MousePointerClickIcon = icon(HCursorPointer01)
export const OctagonXIcon = icon(HCancelCircle)
export const OmegaIcon = icon(HOmega)
export const PanelLeftIcon = icon(HSidebarLeft)
export const PaperclipIcon = icon(HAttachment01)
export const PencilIcon = icon(HPencilEdit02)
export const PencilLineIcon = icon(HEdit02)
export const PlayIcon = icon(HPlay)
export const PlusIcon = icon(HPlusSign)
export const Redo2Icon = icon(HRedo)
export const RemoveFormattingIcon = icon(HTextClear)
export const RepeatIcon = icon(HRepeat)
export const SearchIcon = icon(HSearch01)
export const SendIcon = icon(HSent)
export const SettingsIcon = icon(HSettings01)
export const ShieldCheckIcon = icon(HShieldCheck)
export const SheetIcon = icon(HGoogleSheet)
export const SignatureIcon = icon(HSignature)
export const SparklesIcon = icon(HSparkles)
export const SplitIcon = icon(HTestTube01)
export const StrikethroughIcon = icon(HTextStrikethrough)
export const TableIcon = icon(HTable01)
export const TagIcon = icon(HTag01)
export const TextQuoteIcon = icon(HQuoteUp)
export const TimerIcon = icon(HTimer02)
export const Trash2Icon = icon(HDelete02)
export const TrendingUpIcon = icon(HChartIncrease)
export const TriangleAlertIcon = icon(HAlert02)
export const UnderlineIcon = icon(HTextUnderline)
export const Undo2Icon = icon(HUndo)
export const UserPlusIcon = icon(HUserAdd01)
export const UserRoundCheckIcon = icon(HUserCheck01)
export const UsersIcon = icon(HUserGroup)
export const WalletIcon = icon(HWallet01)
export const ZapIcon = icon(HFlash)
export const HoldIcon = icon(HCursorHold02)
export const HelpIcon = icon(HHelpCircle)
export const InvoiceIcon = icon(HInvoice01)
export const LogOutIcon = icon(HLogout03)
export const StarIcon = icon(HStar)
export const SunIcon = icon(HSun03)
export const LanguagesIcon = icon(HTranslate)
export const UnfoldIcon = icon(HUnfoldMore)
export const XIcon = icon(HCancel01)

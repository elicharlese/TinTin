"use client"

import type { ComponentType } from "react"

import type { SxProps, Theme } from "@mui/material/styles"
import {
  AccountBalanceWallet as WalletIcon,
  Add as AddIcon,
  AttachMoney as AttachMoneyIcon,
  BarChart as BarChartIcon,
  Business as BusinessIcon,
  CalendarMonth as CalendarIcon,
  Autorenew as AutorenewIcon,
  Campaign as CampaignIcon,
  Close as CloseIcon,
  CloudUpload as CloudUploadIcon,
  ContentCopy as ContentCopyIcon,
  CreditCard as CreditCardIcon,
  CreditScore as CreditScoreIcon,
  CurrencyBitcoin as CurrencyBitcoinIcon,
  MenuBook as MenuBookIcon,
  Dashboard as DashboardIcon,
  Delete as DeleteIcon,
  Description as DescriptionIcon,
  Download as DownloadIcon,
  Edit as EditIcon,
  FilterAlt as FilterAltIcon,
  Folder as FolderIcon,
  Groups as GroupsIcon,
  People as PeopleIcon,
  HelpOutline as HelpOutlineIcon,
  HomeWork as HomeWorkIcon,
  InsertDriveFile as InsertDriveFileIcon,
  LocalOffer as LocalOfferIcon,
  Label as LabelIcon,
  MoreHoriz as MoreHorizIcon,
  Notifications as NotificationsIcon,
  OpenInNew as OpenInNewIcon,
  Person as PersonIcon,
  PieChart as PieChartIcon,
  ReceiptLong as ReceiptLongIcon,
  Wallet as WalletSimpleIcon,
  Public as PublicIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
  Share as ShareIcon,
  ShowChart as ShowChartIcon,
  Slideshow as SlideshowIcon,
  SwapVert as SwapVertIcon,
  TrackChanges as TargetIcon,
  TrendingDown as TrendingDownIcon,
  TrendingUp as TrendingUpIcon,
  Visibility as VisibilityIcon,
  DesktopWindows as DesktopWindowsIcon,
  Smartphone as SmartphoneIcon,
  SmartToy as SmartToyIcon,
} from "@mui/icons-material"

type IconComponent = ComponentType<{ className?: string; sx?: SxProps<Theme> }>

const ICONS = {
  Add: AddIcon,
  AccountBalanceWallet: WalletIcon,
  AttachMoney: AttachMoneyIcon,
  BarChart: BarChartIcon,
  Business: BusinessIcon,
  Campaign: CampaignIcon,
  Calendar: CalendarIcon,
  Autorenew: AutorenewIcon,
  CloudUpload: CloudUploadIcon,
  Close: CloseIcon,
  ContentCopy: ContentCopyIcon,
  CreditCard: CreditCardIcon,
  CreditScore: CreditScoreIcon,
  CurrencyBitcoin: CurrencyBitcoinIcon,
  MenuBook: MenuBookIcon,
  Dashboard: DashboardIcon,
  Delete: DeleteIcon,
  Description: DescriptionIcon,
  Download: DownloadIcon,
  Edit: EditIcon,
  FilterAlt: FilterAltIcon,
  Folder: FolderIcon,
  Groups: GroupsIcon,
  HelpOutline: HelpOutlineIcon,
  HomeWork: HomeWorkIcon,
  InsertDriveFile: InsertDriveFileIcon,
  LocalOffer: LocalOfferIcon,
  Label: LabelIcon,
  MoreHoriz: MoreHorizIcon,
  Notifications: NotificationsIcon,
  OpenInNew: OpenInNewIcon,
  People: PeopleIcon,
  Person: PersonIcon,
  PieChart: PieChartIcon,
  ReceiptLong: ReceiptLongIcon,
  Wallet: WalletSimpleIcon,
  Public: PublicIcon,
  Search: SearchIcon,
  Settings: SettingsIcon,
  Share: ShareIcon,
  ShowChart: ShowChartIcon,
  Slideshow: SlideshowIcon,
  SwapVert: SwapVertIcon,
  Target: TargetIcon,
  TrendingDown: TrendingDownIcon,
  TrendingUp: TrendingUpIcon,
  Visibility: VisibilityIcon,
  DesktopWindows: DesktopWindowsIcon,
  Smartphone: SmartphoneIcon,
  SmartToy: SmartToyIcon,
} satisfies Record<string, IconComponent>

export type IconName = keyof typeof ICONS

type IconProps = {
  name: IconName
  className?: string
  size?: number
  sx?: SxProps<Theme>
}

export function Icon({ name, className, size = 16, sx }: IconProps) {
  const Component = ICONS[name]

  if (!Component) {
    if (process.env.NODE_ENV !== "production") {
      console.error(`Icon "${name}" is not registered in ICONS map.`)
    }
    return null
  }

  return <Component className={className} sx={{ fontSize: size, ...sx }} />
}

"use client"

import type { ComponentType } from "react"

import type { SxProps, Theme } from "@mui/material/styles"
import {
  Add as AddIcon,
  BarChart as BarChartIcon,
  Business as BusinessIcon,
  Calendar as CalendarIcon,
  Close as CloseIcon,
  CloudUpload as CloudUploadIcon,
  Description as DescriptionIcon,
  Folder as FolderIcon,
  Groups as GroupsIcon,
  InsertDriveFile as InsertDriveFileIcon,
  MoreHoriz as MoreHorizIcon,
  Notifications as NotificationsIcon,
  OpenInNew as OpenInNewIcon,
  Person as PersonIcon,
  PieChart as PieChartIcon,
  Public as PublicIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
  Share as ShareIcon,
  ShowChart as ShowChartIcon,
  Slideshow as SlideshowIcon,
  SwapVert as SwapVertIcon,
  TrendingDown as TrendingDownIcon,
  TrendingUp as TrendingUpIcon,
  Visibility as VisibilityIcon,
  ContentCopy as ContentCopyIcon,
  CreditCard as CreditCardIcon,
  CurrencyBitcoin as CurrencyBitcoinIcon,
  Dashboard as DashboardIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Edit as EditIcon,
  FilterAlt as FilterAltIcon,
  HelpOutline as HelpOutlineIcon,
  AccountBalanceWallet as WalletIcon,
  AttachMoney as AttachMoneyIcon,
  LocalOffer as LocalOfferIcon,
} from "@mui/icons-material"

export type IconName =
  | "Add"
  | "AccountBalanceWallet"
  | "AttachMoney"
  | "BarChart"
  | "Business"
  | "Calendar"
  | "Close"
  | "CloudUpload"
  | "Description"
  | "Folder"
  | "Groups"
  | "InsertDriveFile"
  | "MoreHoriz"
  | "Notifications"
  | "OpenInNew"
  | "Person"
  | "PieChart"
  | "Public"
  | "Search"
  | "Settings"
  | "Share"
  | "ShowChart"
  | "Slideshow"
  | "SwapVert"
  | "TrendingDown"
  | "TrendingUp"
  | "Visibility"
  | "ContentCopy"
  | "CreditCard"
  | "CurrencyBitcoin"
  | "Dashboard"
  | "Delete"
  | "Download"
  | "Edit"
  | "FilterAlt"
  | "HelpOutline"
  | "LocalOffer"

type IconComponent = ComponentType<{ className?: string; sx?: SxProps<Theme> }>

const ICONS: Record<IconName, IconComponent> = {
  Add: AddIcon,
  AccountBalanceWallet: WalletIcon,
  AttachMoney: AttachMoneyIcon,
  BarChart: BarChartIcon,
  Business: BusinessIcon,
  Calendar: CalendarIcon,
  CloudUpload: CloudUploadIcon,
  Close: CloseIcon,
  ContentCopy: ContentCopyIcon,
  CreditCard: CreditCardIcon,
  CurrencyBitcoin: CurrencyBitcoinIcon,
  Dashboard: DashboardIcon,
  Delete: DeleteIcon,
  Description: DescriptionIcon,
  Download: DownloadIcon,
  Edit: EditIcon,
  FilterAlt: FilterAltIcon,
  Folder: FolderIcon,
  Groups: GroupsIcon,
  HelpOutline: HelpOutlineIcon,
  InsertDriveFile: InsertDriveFileIcon,
  LocalOffer: LocalOfferIcon,
  MoreHoriz: MoreHorizIcon,
  Notifications: NotificationsIcon,
  OpenInNew: OpenInNewIcon,
  Person: PersonIcon,
  PieChart: PieChartIcon,
  Public: PublicIcon,
  Search: SearchIcon,
  Settings: SettingsIcon,
  Share: ShareIcon,
  ShowChart: ShowChartIcon,
  Slideshow: SlideshowIcon,
  SwapVert: SwapVertIcon,
  TrendingDown: TrendingDownIcon,
  TrendingUp: TrendingUpIcon,
  Visibility: VisibilityIcon,
}

type IconProps = {
  name: IconName
  className?: string
  size?: number
  sx?: SxProps<Theme>
}

export function Icon({ name, className, size = 16, sx }: IconProps) {
  const Component = ICONS[name]

  return <Component className={className} sx={{ fontSize: size, ...sx }} />
}

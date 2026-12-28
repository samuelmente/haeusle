/**
* This file was @generated using pocketbase-typegen
*/

import type PocketBase from 'pocketbase'
import type { RecordService } from 'pocketbase'

export const Collections = {
	Authorigins: "_authOrigins",
	Externalauths: "_externalAuths",
	Mfas: "_mfas",
	Otps: "_otps",
	Superusers: "_superusers",
	BackupStatus: "backup_status",
	BinPickups: "bin_pickups",
	BinTitles: "bin_titles",
	Bins: "bins",
	Floors: "floors",
	Projects: "projects",
	PushKeys: "push_keys",
	PushPublicKeys: "push_public_keys",
	PushSubscriptions: "push_subscriptions",
	RecurringCosts: "recurring_costs",
	RecurringTasks: "recurring_tasks",
	Rooms: "rooms",
	SentNotifications: "sent_notifications",
	Services: "services",
	Settings: "settings",
	ShoppingItems: "shopping_items",
	Shortcuts: "shortcuts",
	Thanks: "thanks",
	TodoCategories: "todo_categories",
	Todos: "todos",
	Users: "users",
} as const
export type Collections = typeof Collections[keyof typeof Collections]

// Alias types for improved usability
export type IsoDateString = string
export type IsoAutoDateString = string & { readonly autodate: unique symbol }
export type RecordIdString = string
export type FileNameString = string & { readonly filename: unique symbol }
export type HTMLString = string

type ExpandType<T> = unknown extends T
	? T extends unknown
		? { expand?: unknown }
		: { expand: T }
	: { expand: T }

// System fields
export type BaseSystemFields<T = unknown> = {
	id: RecordIdString
	collectionId: string
	collectionName: Collections
} & ExpandType<T>

export type AuthSystemFields<T = unknown> = {
	email: string
	emailVisibility: boolean
	username: string
	verified: boolean
} & BaseSystemFields<T>

// Record types for each collection

export type AuthoriginsRecord = {
	collectionRef: string
	created: IsoAutoDateString
	fingerprint: string
	id: string
	recordRef: string
	updated: IsoAutoDateString
}

export type ExternalauthsRecord = {
	collectionRef: string
	created: IsoAutoDateString
	id: string
	provider: string
	providerId: string
	recordRef: string
	updated: IsoAutoDateString
}

export type MfasRecord = {
	collectionRef: string
	created: IsoAutoDateString
	id: string
	method: string
	recordRef: string
	updated: IsoAutoDateString
}

export type OtpsRecord = {
	collectionRef: string
	created: IsoAutoDateString
	id: string
	password: string
	recordRef: string
	sentTo?: string
	updated: IsoAutoDateString
}

export type SuperusersRecord = {
	created: IsoAutoDateString
	email: string
	emailVisibility?: boolean
	id: string
	password: string
	tokenKey: string
	updated: IsoAutoDateString
	verified?: boolean
}

export const BackupStatusZipCheckOptions = {
	"ok": "ok",
	"failed": "failed",
} as const
export type BackupStatusZipCheckOptions = typeof BackupStatusZipCheckOptions[keyof typeof BackupStatusZipCheckOptions]
export type BackupStatusRecord = {
	id: string
	modified?: IsoDateString
	name?: string
	scan_failed_at?: IsoDateString
	scanned_at?: IsoDateString
	zip_check?: BackupStatusZipCheckOptions
	zip_checked_at?: IsoDateString
}

export type BinPickupsRecord = {
	bin: RecordIdString
	cancelled?: boolean
	created: IsoAutoDateString
	date: IsoDateString
	ics_uid: string
	id: string
	label?: string
	put_back_at?: IsoDateString
	put_back_by?: RecordIdString
	put_out_at?: IsoDateString
	put_out_by?: RecordIdString
	updated: IsoAutoDateString
}

export type BinTitlesRecord = {
	bin?: RecordIdString
	created: IsoAutoDateString
	id: string
	label?: string
	title?: string
	updated: IsoAutoDateString
}

export const BinsColorOptions = {
	"blue": "blue",
	"yellow": "yellow",
	"brown": "brown",
	"grey": "grey",
	"green": "green",
} as const
export type BinsColorOptions = typeof BinsColorOptions[keyof typeof BinsColorOptions]
export type BinsRecord = {
	color: BinsColorOptions
	created: IsoAutoDateString
	id: string
	interval_days?: number
	last_taken_at?: IsoDateString
	match_text?: string
	name: string
	previous_taken_at?: IsoDateString
	recurring_cost?: RecordIdString
	size_l?: number
	updated: IsoAutoDateString
}

export type FloorsRecord = {
	created: IsoAutoDateString
	id: string
	name: string
	sort_order?: number
	updated: IsoAutoDateString
}

export const ProjectsCategoryOptions = {
	"renovation": "renovation",
	"maintenance": "maintenance",
	"purchase": "purchase",
	"garden": "garden",
} as const
export type ProjectsCategoryOptions = typeof ProjectsCategoryOptions[keyof typeof ProjectsCategoryOptions]

export const ProjectsStatusOptions = {
	"idea": "idea",
	"planned": "planned",
	"active": "active",
	"done": "done",
} as const
export type ProjectsStatusOptions = typeof ProjectsStatusOptions[keyof typeof ProjectsStatusOptions]

export const ProjectsPriorityOptions = {
	"high": "high",
	"medium": "medium",
	"low": "low",
} as const
export type ProjectsPriorityOptions = typeof ProjectsPriorityOptions[keyof typeof ProjectsPriorityOptions]

export const ProjectsIconOptions = {
	"house": "house",
	"stack": "stack",
	"paint-roller": "paint-roller",
	"paint-brush": "paint-brush",
	"wall": "wall",
	"hammer": "hammer",
	"wrench": "wrench",
	"ladder": "ladder",
	"hard-hat": "hard-hat",
	"ruler": "ruler",
	"bathtub": "bathtub",
	"shower": "shower",
	"toilet": "toilet",
	"cooking-pot": "cooking-pot",
	"couch": "couch",
	"armchair": "armchair",
	"bed": "bed",
	"lamp": "lamp",
	"door": "door",
	"garage": "garage",
	"warehouse": "warehouse",
	"solar-panel": "solar-panel",
	"charging-station": "charging-station",
	"lightning": "lightning",
	"thermometer": "thermometer",
	"flame": "flame",
	"drop": "drop",
	"siren": "siren",
	"plant": "plant",
	"tree": "tree",
} as const
export type ProjectsIconOptions = typeof ProjectsIconOptions[keyof typeof ProjectsIconOptions]
export type ProjectsRecord = {
	actual_end?: IsoDateString
	actual_start?: IsoDateString
	assignee?: RecordIdString
	category?: ProjectsCategoryOptions
	completed_at?: IsoDateString
	completed_by?: RecordIdString
	created: IsoAutoDateString
	icon: ProjectsIconOptions
	id: string
	notes?: string
	planned_cost?: number
	planned_end?: IsoDateString
	planned_start?: IsoDateString
	priority: ProjectsPriorityOptions
	room?: RecordIdString
	status: ProjectsStatusOptions
	title: string
	updated: IsoAutoDateString
}

export type PushKeysRecord = {
	created: IsoAutoDateString
	id: string
	private_key: string
	public_key: string
}

export type PushPublicKeysRecord = {
	id: string
	public_key: string
}

export type PushSubscriptionsRecord = {
	auth: string
	created: IsoAutoDateString
	device_name?: string
	endpoint: string
	id: string
	p256dh: string
	updated: IsoAutoDateString
	user: RecordIdString
}

export const RecurringCostsCategoryOptions = {
	"loan": "loan",
	"energy": "energy",
	"insurance": "insurance",
	"taxes": "taxes",
	"waste": "waste",
	"maintenance": "maintenance",
	"other": "other",
} as const
export type RecurringCostsCategoryOptions = typeof RecurringCostsCategoryOptions[keyof typeof RecurringCostsCategoryOptions]

export const RecurringCostsIntervalOptions = {
	"monthly": "monthly",
	"quarterly": "quarterly",
	"half_yearly": "half_yearly",
	"yearly": "yearly",
} as const
export type RecurringCostsIntervalOptions = typeof RecurringCostsIntervalOptions[keyof typeof RecurringCostsIntervalOptions]

export const RecurringCostsNoticeUnitOptions = {
	"days": "days",
	"weeks": "weeks",
	"months": "months",
} as const
export type RecurringCostsNoticeUnitOptions = typeof RecurringCostsNoticeUnitOptions[keyof typeof RecurringCostsNoticeUnitOptions]

export const RecurringCostsIconOptions = {
	"bank": "bank",
	"lightning": "lightning",
	"flame": "flame",
	"thermometer-hot": "thermometer-hot",
	"gas-can": "gas-can",
	"charging-station": "charging-station",
	"drop": "drop",
	"shield-check": "shield-check",
	"house": "house",
	"couch": "couch",
	"umbrella": "umbrella",
	"receipt": "receipt",
	"trash": "trash",
	"wrench": "wrench",
	"broom": "broom",
	"fan": "fan",
	"coins": "coins",
	"wifi-high": "wifi-high",
	"television-simple": "television-simple",
} as const
export type RecurringCostsIconOptions = typeof RecurringCostsIconOptions[keyof typeof RecurringCostsIconOptions]

export const RecurringCostsToneOptions = {
	"brick": "brick",
	"sky": "sky",
	"honey": "honey",
	"sage": "sage",
	"berry": "berry",
	"linen": "linen",
} as const
export type RecurringCostsToneOptions = typeof RecurringCostsToneOptions[keyof typeof RecurringCostsToneOptions]
export type RecurringCostsRecord = {
	amount: number
	category: RecurringCostsCategoryOptions
	contract_end?: IsoDateString
	contract_number?: string
	created: IsoAutoDateString
	due_month?: number
	end_date?: IsoDateString
	icon: RecurringCostsIconOptions
	id: string
	interval: RecurringCostsIntervalOptions
	notice_period?: number
	notice_unit?: RecurringCostsNoticeUnitOptions
	provider?: string
	renewal_months?: number
	replaces?: RecordIdString
	start_date: IsoDateString
	title: string
	tone: RecurringCostsToneOptions
	updated: IsoAutoDateString
}

export const RecurringTasksPriorityOptions = {
	"high": "high",
	"medium": "medium",
	"low": "low",
} as const
export type RecurringTasksPriorityOptions = typeof RecurringTasksPriorityOptions[keyof typeof RecurringTasksPriorityOptions]

export const RecurringTasksIconOptions = {
	"wrench": "wrench",
	"flame": "flame",
	"fan": "fan",
	"drop": "drop",
	"pipe": "pipe",
	"thermometer": "thermometer",
	"siren": "siren",
	"hard-drives": "hard-drives",
	"lightning": "lightning",
	"broom": "broom",
	"shower": "shower",
	"bed": "bed",
	"t-shirt": "t-shirt",
	"plant": "plant",
	"snowflake": "snowflake",
	"fire-extinguisher": "fire-extinguisher",
	"washing-machine": "washing-machine",
	"package": "package",
	"desk": "desk",
	"couch": "couch",
	"cooking-pot": "cooking-pot",
	"fork-knife": "fork-knife",
	"door": "door",
	"toilet": "toilet",
	"bathtub": "bathtub",
	"baby": "baby",
	"ladder": "ladder",
	"sun-horizon": "sun-horizon",
	"tree": "tree",
} as const
export type RecurringTasksIconOptions = typeof RecurringTasksIconOptions[keyof typeof RecurringTasksIconOptions]

export const RecurringTasksToneOptions = {
	"brick": "brick",
	"sky": "sky",
	"honey": "honey",
	"sage": "sage",
	"berry": "berry",
	"linen": "linen",
} as const
export type RecurringTasksToneOptions = typeof RecurringTasksToneOptions[keyof typeof RecurringTasksToneOptions]
export type RecurringTasksRecord = {
	anchor_date: IsoDateString
	assignee?: RecordIdString
	cost?: number
	created: IsoAutoDateString
	icon: RecurringTasksIconOptions
	id: string
	interval_months: number
	lead_days?: number
	note?: string
	paused?: boolean
	planned_until?: IsoDateString
	priority: RecurringTasksPriorityOptions
	recurring_cost?: RecordIdString
	room?: RecordIdString
	title: string
	tone: RecurringTasksToneOptions
	updated: IsoAutoDateString
}

export const RoomsImageAreaOptions = {
	"roof": "roof",
	"attic": "attic",
	"bedroom": "bedroom",
	"bathroom": "bathroom",
	"kids_room": "kids_room",
	"living_room": "living_room",
	"kitchen": "kitchen",
	"hallway": "hallway",
	"laundry_room": "laundry_room",
	"office": "office",
	"boiler_room": "boiler_room",
} as const
export type RoomsImageAreaOptions = typeof RoomsImageAreaOptions[keyof typeof RoomsImageAreaOptions]

export const RoomsIconOptions = {
	"package": "package",
	"washing-machine": "washing-machine",
	"flame": "flame",
	"wrench": "wrench",
	"door": "door",
	"stairs": "stairs",
	"cooking-pot": "cooking-pot",
	"couch": "couch",
	"toilet": "toilet",
	"bed": "bed",
	"baby": "baby",
	"bathtub": "bathtub",
	"shower": "shower",
	"ladder": "ladder",
	"tree": "tree",
	"garage": "garage",
	"fork-knife": "fork-knife",
	"desk": "desk",
	"sun-horizon": "sun-horizon",
	"plant": "plant",
} as const
export type RoomsIconOptions = typeof RoomsIconOptions[keyof typeof RoomsIconOptions]
export type RoomsRecord = {
	area_m2?: number
	created: IsoAutoDateString
	floor: RecordIdString
	height_cm?: number
	icon: RoomsIconOptions
	id: string
	image_area?: RoomsImageAreaOptions
	length_cm?: number
	name: string
	sort_order?: number
	updated: IsoAutoDateString
	width_cm?: number
}

export const SentNotificationsKindOptions = {
	"morning": "morning",
	"bins_out": "bins_out",
	"bins_back": "bins_back",
	"bin_calendar": "bin_calendar",
	"notice": "notice",
	"backup": "backup",
} as const
export type SentNotificationsKindOptions = typeof SentNotificationsKindOptions[keyof typeof SentNotificationsKindOptions]
export type SentNotificationsRecord = {
	created: IsoAutoDateString
	day: IsoDateString
	id: string
	key?: string
	kind: SentNotificationsKindOptions
	user: RecordIdString
}

export type ServicesRecord = {
	email: string
	emailVisibility?: boolean
	id: string
	password: string
	tokenKey: string
	verified?: boolean
}

export const SettingsDisabledModulesOptions = {
	"shopping": "shopping",
	"bins": "bins",
	"recurring": "recurring",
	"projects": "projects",
	"costs": "costs",
} as const
export type SettingsDisabledModulesOptions = typeof SettingsDisabledModulesOptions[keyof typeof SettingsDisabledModulesOptions]

export const SettingsHouseTypeOptions = {
	"terraced": "terraced",
	"detached": "detached",
	"apartment": "apartment",
} as const
export type SettingsHouseTypeOptions = typeof SettingsHouseTypeOptions[keyof typeof SettingsHouseTypeOptions]
export type SettingsRecord = {
	disabled_modules?: SettingsDisabledModulesOptions[]
	house_type?: SettingsHouseTypeOptions
	id: string
	jobs_seen_at?: IsoDateString
	jobs_version?: string
	latest_version?: string
	latest_version_checked_at?: IsoDateString
	latest_version_notes?: string
	setup_completed_at?: IsoDateString
}

export const ShoppingItemsStatusOptions = {
	"wish": "wish",
	"to_buy": "to_buy",
	"ordered": "ordered",
	"arrived": "arrived",
} as const
export type ShoppingItemsStatusOptions = typeof ShoppingItemsStatusOptions[keyof typeof ShoppingItemsStatusOptions]

export const ShoppingItemsCarrierOptions = {
	"dhl": "dhl",
	"hermes": "hermes",
	"dpd": "dpd",
	"gls": "gls",
	"ups": "ups",
	"other": "other",
} as const
export type ShoppingItemsCarrierOptions = typeof ShoppingItemsCarrierOptions[keyof typeof ShoppingItemsCarrierOptions]

export const ShoppingItemsIconOptions = {
	"package": "package",
	"washing-machine": "washing-machine",
	"desk": "desk",
	"couch": "couch",
	"cooking-pot": "cooking-pot",
	"fork-knife": "fork-knife",
	"door": "door",
	"toilet": "toilet",
	"baby": "baby",
	"bed": "bed",
	"bathtub": "bathtub",
	"shower": "shower",
	"lamp": "lamp",
	"ladder": "ladder",
	"stack": "stack",
	"paint-roller": "paint-roller",
	"solar-panel": "solar-panel",
	"charging-station": "charging-station",
	"siren": "siren",
	"flame": "flame",
	"lightning": "lightning",
	"drop": "drop",
	"garage": "garage",
	"warehouse": "warehouse",
	"sun-horizon": "sun-horizon",
	"plant": "plant",
	"tree": "tree",
	"thermometer": "thermometer",
	"stairs": "stairs",
	"wrench": "wrench",
} as const
export type ShoppingItemsIconOptions = typeof ShoppingItemsIconOptions[keyof typeof ShoppingItemsIconOptions]

export const ShoppingItemsToneOptions = {
	"brick": "brick",
	"sky": "sky",
	"honey": "honey",
	"sage": "sage",
	"berry": "berry",
	"linen": "linen",
} as const
export type ShoppingItemsToneOptions = typeof ShoppingItemsToneOptions[keyof typeof ShoppingItemsToneOptions]
export type ShoppingItemsRecord<Tpage_data = unknown> = {
	arrived_at?: IsoDateString
	arrived_by?: RecordIdString
	assignee?: RecordIdString
	carrier?: ShoppingItemsCarrierOptions
	created: IsoAutoDateString
	delivery_date?: IsoDateString
	icon?: ShoppingItemsIconOptions
	id: string
	link?: string
	link_checked?: string
	note?: string
	ordered_at?: IsoDateString
	ordered_by?: RecordIdString
	page_data?: null | Tpage_data
	page_html?: string
	price?: number
	project?: RecordIdString
	quantity: number
	room?: RecordIdString
	shop?: string
	shortcut?: RecordIdString
	status: ShoppingItemsStatusOptions
	title: string
	tone?: ShoppingItemsToneOptions
	tracking_number?: string
	tracking_url?: string
	updated: IsoAutoDateString
}

export type ShortcutsRecord = {
	email: string
	emailVisibility?: boolean
	id: string
	name: string
	password: string
	tokenKey: string
	user: RecordIdString
	verified?: boolean
}

export type ThanksRecord = {
	created: IsoAutoDateString
	delivered_at?: IsoDateString
	from: RecordIdString
	id: string
	to: RecordIdString
}

export type TodoCategoriesRecord = {
	created: IsoAutoDateString
	id: string
	merged_into?: RecordIdString
	name: string
	updated: IsoAutoDateString
}

export const TodosPriorityOptions = {
	"high": "high",
	"medium": "medium",
	"low": "low",
} as const
export type TodosPriorityOptions = typeof TodosPriorityOptions[keyof typeof TodosPriorityOptions]
export type TodosRecord = {
	assignee?: RecordIdString
	category?: RecordIdString
	claimed_by?: RecordIdString
	claimed_on?: IsoDateString
	completed_at?: IsoDateString
	completed_by?: RecordIdString
	created: IsoAutoDateString
	due_date?: IsoDateString
	id: string
	noisy?: boolean
	priority: TodosPriorityOptions
	project?: RecordIdString
	recurring_task?: RecordIdString
	room?: RecordIdString
	title: string
	updated: IsoAutoDateString
}

export const UsersToneOptions = {
	"brick": "brick",
	"sky": "sky",
	"honey": "honey",
	"sage": "sage",
	"berry": "berry",
	"linen": "linen",
} as const
export type UsersToneOptions = typeof UsersToneOptions[keyof typeof UsersToneOptions]

export const UsersNotifyTypesOptions = {
	"todos": "todos",
	"bins": "bins",
	"recurring_tasks": "recurring_tasks",
	"deadlines": "deadlines",
	"deliveries": "deliveries",
	"garden": "garden",
	"frost": "frost",
	"backup": "backup",
	"weekly": "weekly",
} as const
export type UsersNotifyTypesOptions = typeof UsersNotifyTypesOptions[keyof typeof UsersNotifyTypesOptions]

export const UsersLookOptions = {
	"house": "house",
	"midnight": "midnight",
	"seventies": "seventies",
	"bubblegum": "bubblegum",
	"paper": "paper",
	"forest": "forest",
} as const
export type UsersLookOptions = typeof UsersLookOptions[keyof typeof UsersLookOptions]

export const UsersFontOptions = {
	"bricolage": "bricolage",
	"fraunces": "fraunces",
	"nunito": "nunito",
	"space_grotesk": "space_grotesk",
} as const
export type UsersFontOptions = typeof UsersFontOptions[keyof typeof UsersFontOptions]

export const UsersCompanionOptions = {
	"teddy": "teddy",
	"cat": "cat",
} as const
export type UsersCompanionOptions = typeof UsersCompanionOptions[keyof typeof UsersCompanionOptions]
export type UsersRecord = {
	brief_later_until?: IsoDateString
	brief_seen_at?: IsoDateString
	companion?: UsersCompanionOptions
	created: IsoAutoDateString
	email?: string
	emailVisibility?: boolean
	font?: UsersFontOptions
	id: string
	initials: string
	look?: UsersLookOptions
	name?: string
	notify_time?: string
	notify_types?: UsersNotifyTypesOptions[]
	password: string
	tokenKey: string
	tone: UsersToneOptions
	updated: IsoAutoDateString
	verified?: boolean
}

// Response types include system fields and match responses from the PocketBase API
export type AuthoriginsResponse<Texpand = unknown> = Required<AuthoriginsRecord> & BaseSystemFields<Texpand>
export type ExternalauthsResponse<Texpand = unknown> = Required<ExternalauthsRecord> & BaseSystemFields<Texpand>
export type MfasResponse<Texpand = unknown> = Required<MfasRecord> & BaseSystemFields<Texpand>
export type OtpsResponse<Texpand = unknown> = Required<OtpsRecord> & BaseSystemFields<Texpand>
export type SuperusersResponse<Texpand = unknown> = Required<SuperusersRecord> & AuthSystemFields<Texpand>
export type BackupStatusResponse<Texpand = unknown> = Required<BackupStatusRecord> & BaseSystemFields<Texpand>
export type BinPickupsResponse<Texpand = unknown> = Required<BinPickupsRecord> & BaseSystemFields<Texpand>
export type BinTitlesResponse<Texpand = unknown> = Required<BinTitlesRecord> & BaseSystemFields<Texpand>
export type BinsResponse<Texpand = unknown> = Required<BinsRecord> & BaseSystemFields<Texpand>
export type FloorsResponse<Texpand = unknown> = Required<FloorsRecord> & BaseSystemFields<Texpand>
export type ProjectsResponse<Texpand = unknown> = Required<ProjectsRecord> & BaseSystemFields<Texpand>
export type PushKeysResponse<Texpand = unknown> = Required<PushKeysRecord> & BaseSystemFields<Texpand>
export type PushPublicKeysResponse<Texpand = unknown> = Required<PushPublicKeysRecord> & BaseSystemFields<Texpand>
export type PushSubscriptionsResponse<Texpand = unknown> = Required<PushSubscriptionsRecord> & BaseSystemFields<Texpand>
export type RecurringCostsResponse<Texpand = unknown> = Required<RecurringCostsRecord> & BaseSystemFields<Texpand>
export type RecurringTasksResponse<Texpand = unknown> = Required<RecurringTasksRecord> & BaseSystemFields<Texpand>
export type RoomsResponse<Texpand = unknown> = Required<RoomsRecord> & BaseSystemFields<Texpand>
export type SentNotificationsResponse<Texpand = unknown> = Required<SentNotificationsRecord> & BaseSystemFields<Texpand>
export type ServicesResponse<Texpand = unknown> = Required<ServicesRecord> & AuthSystemFields<Texpand>
export type SettingsResponse<Texpand = unknown> = Required<SettingsRecord> & BaseSystemFields<Texpand>
export type ShoppingItemsResponse<Tpage_data = unknown, Texpand = unknown> = Required<ShoppingItemsRecord<Tpage_data>> & BaseSystemFields<Texpand>
export type ShortcutsResponse<Texpand = unknown> = Required<ShortcutsRecord> & AuthSystemFields<Texpand>
export type ThanksResponse<Texpand = unknown> = Required<ThanksRecord> & BaseSystemFields<Texpand>
export type TodoCategoriesResponse<Texpand = unknown> = Required<TodoCategoriesRecord> & BaseSystemFields<Texpand>
export type TodosResponse<Texpand = unknown> = Required<TodosRecord> & BaseSystemFields<Texpand>
export type UsersResponse<Texpand = unknown> = Required<UsersRecord> & AuthSystemFields<Texpand>

// Types containing all Records and Responses, useful for creating typing helper functions

export type CollectionRecords = {
	_authOrigins: AuthoriginsRecord
	_externalAuths: ExternalauthsRecord
	_mfas: MfasRecord
	_otps: OtpsRecord
	_superusers: SuperusersRecord
	backup_status: BackupStatusRecord
	bin_pickups: BinPickupsRecord
	bin_titles: BinTitlesRecord
	bins: BinsRecord
	floors: FloorsRecord
	projects: ProjectsRecord
	push_keys: PushKeysRecord
	push_public_keys: PushPublicKeysRecord
	push_subscriptions: PushSubscriptionsRecord
	recurring_costs: RecurringCostsRecord
	recurring_tasks: RecurringTasksRecord
	rooms: RoomsRecord
	sent_notifications: SentNotificationsRecord
	services: ServicesRecord
	settings: SettingsRecord
	shopping_items: ShoppingItemsRecord
	shortcuts: ShortcutsRecord
	thanks: ThanksRecord
	todo_categories: TodoCategoriesRecord
	todos: TodosRecord
	users: UsersRecord
}

export type CollectionResponses = {
	_authOrigins: AuthoriginsResponse
	_externalAuths: ExternalauthsResponse
	_mfas: MfasResponse
	_otps: OtpsResponse
	_superusers: SuperusersResponse
	backup_status: BackupStatusResponse
	bin_pickups: BinPickupsResponse
	bin_titles: BinTitlesResponse
	bins: BinsResponse
	floors: FloorsResponse
	projects: ProjectsResponse
	push_keys: PushKeysResponse
	push_public_keys: PushPublicKeysResponse
	push_subscriptions: PushSubscriptionsResponse
	recurring_costs: RecurringCostsResponse
	recurring_tasks: RecurringTasksResponse
	rooms: RoomsResponse
	sent_notifications: SentNotificationsResponse
	services: ServicesResponse
	settings: SettingsResponse
	shopping_items: ShoppingItemsResponse
	shortcuts: ShortcutsResponse
	thanks: ThanksResponse
	todo_categories: TodoCategoriesResponse
	todos: TodosResponse
	users: UsersResponse
}

// Utility types for create/update operations

type ProcessCreateAndUpdateFields<T> = Omit<{
	// Omit AutoDate fields
	[K in keyof T as Extract<T[K], IsoAutoDateString> extends never ? K : never]: 
		// Convert FileNameString to File
		T[K] extends infer U ? 
			U extends (FileNameString | FileNameString[]) ? 
				U extends any[] ? File[] : File 
			: U
		: never
}, 'id'>

// Create type for Auth collections
export type CreateAuth<T> = {
	id?: RecordIdString
	email: string
	emailVisibility?: boolean
	password: string
	passwordConfirm: string
	verified?: boolean
} & ProcessCreateAndUpdateFields<T>

// Create type for Base collections
export type CreateBase<T> = {
	id?: RecordIdString
} & ProcessCreateAndUpdateFields<T>

// Update type for Auth collections
export type UpdateAuth<T> = Partial<
	Omit<ProcessCreateAndUpdateFields<T>, keyof AuthSystemFields>
> & {
	email?: string
	emailVisibility?: boolean
	oldPassword?: string
	password?: string
	passwordConfirm?: string
	verified?: boolean
}

// Update type for Base collections
export type UpdateBase<T> = Partial<
	Omit<ProcessCreateAndUpdateFields<T>, keyof BaseSystemFields>
>

// Get the correct create type for any collection
export type Create<T extends keyof CollectionResponses> =
	CollectionResponses[T] extends AuthSystemFields
		? CreateAuth<CollectionRecords[T]>
		: CreateBase<CollectionRecords[T]>

// Get the correct update type for any collection
export type Update<T extends keyof CollectionResponses> =
	CollectionResponses[T] extends AuthSystemFields
		? UpdateAuth<CollectionRecords[T]>
		: UpdateBase<CollectionRecords[T]>

// Type for usage with type asserted PocketBase instance
// https://github.com/pocketbase/js-sdk#specify-typescript-definitions

export type TypedPocketBase = {
	collection<T extends keyof CollectionResponses>(
		idOrName: T
	): RecordService<CollectionResponses[T]>
} & PocketBase

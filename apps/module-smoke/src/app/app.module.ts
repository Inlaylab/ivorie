// Proves NgModule use: every IV_*_IMPORTS array plus the standalone classes of the other entries.
// Arrays are spread: they are readonly tuples, and NgModule imports takes only plain arrays.
import { NgModule, provideZonelessChangeDetection } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { IvorieModule } from '@inlaylab/ivorie/core';
import { IV_ACCORDION_IMPORTS } from '@inlaylab/ivorie/accordion';
import { IV_ALERT_IMPORTS } from '@inlaylab/ivorie/alert';
import { IV_ALERT_DIALOG_IMPORTS } from '@inlaylab/ivorie/alert-dialog';
import { IvAspectRatio } from '@inlaylab/ivorie/aspect-ratio';
import { IV_AVATAR_IMPORTS } from '@inlaylab/ivorie/avatar';
import { IvBadge } from '@inlaylab/ivorie/badge';
import { IV_BREADCRUMB_IMPORTS } from '@inlaylab/ivorie/breadcrumb';
import { IvButton } from '@inlaylab/ivorie/button';
import { IV_BUTTON_GROUP_IMPORTS } from '@inlaylab/ivorie/button-group';
import { IvCalendar } from '@inlaylab/ivorie/calendar';
import { IV_CARD_IMPORTS } from '@inlaylab/ivorie/card';
import { IV_CHART_IMPORTS } from '@inlaylab/ivorie/chart';
import { IvCheckbox } from '@inlaylab/ivorie/checkbox';
import { IV_COLLAPSIBLE_IMPORTS } from '@inlaylab/ivorie/collapsible';
import { IV_COMBOBOX_IMPORTS } from '@inlaylab/ivorie/combobox';
import { IV_CONTEXT_MENU_IMPORTS } from '@inlaylab/ivorie/context-menu';
import { IV_MENUBAR_IMPORTS } from '@inlaylab/ivorie/menubar';
import { IV_NAVIGATION_MENU_IMPORTS } from '@inlaylab/ivorie/navigation-menu';
import { IV_POPOVER_IMPORTS } from '@inlaylab/ivorie/popover';
import { IV_SHEET_IMPORTS } from '@inlaylab/ivorie/sheet';
import { IvSlider } from '@inlaylab/ivorie/slider';
import { IvToggle } from '@inlaylab/ivorie/toggle';
import { IV_TOGGLE_GROUP_IMPORTS } from '@inlaylab/ivorie/toggle-group';
import { IV_CAROUSEL_IMPORTS } from '@inlaylab/ivorie/carousel';
import { IV_COMMAND_IMPORTS } from '@inlaylab/ivorie/command';
import { IV_DRAWER_IMPORTS } from '@inlaylab/ivorie/drawer';
import { IvIcon } from '@inlaylab/ivorie/icon';
import { IV_INPUT_OTP_IMPORTS } from '@inlaylab/ivorie/input-otp';
import { IV_RESIZABLE_IMPORTS } from '@inlaylab/ivorie/resizable';
import { IV_DIALOG_IMPORTS } from '@inlaylab/ivorie/dialog';
import { IV_DROPDOWN_MENU_IMPORTS } from '@inlaylab/ivorie/dropdown-menu';
import { IV_EMPTY_IMPORTS } from '@inlaylab/ivorie/empty';
import { IV_FIELD_IMPORTS } from '@inlaylab/ivorie/field';
import { IV_HOVER_CARD_IMPORTS } from '@inlaylab/ivorie/hover-card';
import { IV_INPUT_IMPORTS } from '@inlaylab/ivorie/input';
import { IV_ITEM_IMPORTS } from '@inlaylab/ivorie/item';
import { IV_KBD_IMPORTS } from '@inlaylab/ivorie/kbd';
import { IV_NATIVE_SELECT_IMPORTS } from '@inlaylab/ivorie/native-select';
import { IV_PAGINATION_IMPORTS } from '@inlaylab/ivorie/pagination';
import { IvProgress } from '@inlaylab/ivorie/progress';
import { IvBarList } from '@inlaylab/ivorie/bar-list';
import { IvDelta } from '@inlaylab/ivorie/delta';
import { IvLightField } from '@inlaylab/ivorie/light-field';
import { IvTraceWaterfall } from '@inlaylab/ivorie/trace-waterfall';
import { IvVoiceInput } from '@inlaylab/ivorie/voice-input';
import { IvJsonViewer } from '@inlaylab/ivorie/json-viewer';
import { IvFlow } from '@inlaylab/ivorie/flow';
import { IvEventCalendar } from '@inlaylab/ivorie/event-calendar';
import { IvFilters } from '@inlaylab/ivorie/filters';
import { IvTour } from '@inlaylab/ivorie/tour';
import { IvSortable } from '@inlaylab/ivorie/sortable';
import { IvKanban } from '@inlaylab/ivorie/kanban';
import { IV_HOTKEYS_IMPORTS } from '@inlaylab/ivorie/hotkeys';
import { IV_TOOLBAR_IMPORTS } from '@inlaylab/ivorie/toolbar';
import { IvTree } from '@inlaylab/ivorie/tree';
import { IvActionBar } from '@inlaylab/ivorie/action-bar';
import { IV_BANNER_IMPORTS } from '@inlaylab/ivorie/banner';
import { IvCopyButton } from '@inlaylab/ivorie/copy-button';
import { IV_DESCRIPTION_LIST_IMPORTS } from '@inlaylab/ivorie/description-list';
import { IV_SCROLL_SPY_IMPORTS } from '@inlaylab/ivorie/scroll-spy';
import { IvStatus } from '@inlaylab/ivorie/status';
import { IV_TIMELINE_IMPORTS } from '@inlaylab/ivorie/timeline';
import { IvHeading, IvProse } from '@inlaylab/ivorie/typography';
import { IvMarquee } from '@inlaylab/ivorie/marquee';
import { IvAnimatedNumber } from '@inlaylab/ivorie/animated-number';
import { IvTextReveal } from '@inlaylab/ivorie/text-reveal';
import { IvReveal } from '@inlaylab/ivorie/reveal';
import { IvPattern } from '@inlaylab/ivorie/pattern';
import { IvProgressiveBlur } from '@inlaylab/ivorie/progressive-blur';
import { IvConnector } from '@inlaylab/ivorie/connector';
import { IvDeviceFrame } from '@inlaylab/ivorie/device-frame';
import { IvBackground } from '@inlaylab/ivorie/background';
import { IvTiltCard } from '@inlaylab/ivorie/tilt-card';
import { IvSpotlight } from '@inlaylab/ivorie/spotlight';
import { IvBorderBeam } from '@inlaylab/ivorie/border-beam';
import { IvGauge } from '@inlaylab/ivorie/gauge';
import { IvMeter } from '@inlaylab/ivorie/meter';
import { IvSparkline } from '@inlaylab/ivorie/sparkline';
import { IV_STAT_IMPORTS } from '@inlaylab/ivorie/stat';
import { IvTracker } from '@inlaylab/ivorie/tracker';
import { IV_RADIO_GROUP_IMPORTS } from '@inlaylab/ivorie/radio-group';
import { IV_SCROLL_AREA_IMPORTS } from '@inlaylab/ivorie/scroll-area';
import { IV_SELECT_IMPORTS } from '@inlaylab/ivorie/select';
import { IvSeparator } from '@inlaylab/ivorie/separator';
import { IV_SIDEBAR_IMPORTS } from '@inlaylab/ivorie/sidebar';
import { IvSkeleton } from '@inlaylab/ivorie/skeleton';
import { IvSpinner } from '@inlaylab/ivorie/spinner';
import { IvSwitch } from '@inlaylab/ivorie/switch';
import { IV_TABLE_IMPORTS } from '@inlaylab/ivorie/table';
import { IV_DATA_TABLE_IMPORTS } from '@inlaylab/ivorie/data-table';
import { IV_TABS_IMPORTS } from '@inlaylab/ivorie/tabs';
import { IvToast, IvToastContainer, provideIvToast } from '@inlaylab/ivorie/toast';
import { IV_TOOLTIP_IMPORTS } from '@inlaylab/ivorie/tooltip';
import { IV_SELECT_PICKER_IMPORTS } from '@inlaylab/ivorie/extras/select-picker';
import { IV_ATTACHMENT_IMPORTS } from '@inlaylab/ivorie/attachment';
import { IV_BUBBLE_IMPORTS } from '@inlaylab/ivorie/bubble';
import { IV_CODE_BLOCK_IMPORTS } from '@inlaylab/ivorie/code-block';
import { IV_MARKER_IMPORTS } from '@inlaylab/ivorie/marker';
import { IV_MESSAGE_IMPORTS } from '@inlaylab/ivorie/message';
import { IV_MESSAGE_SCROLLER_IMPORTS } from '@inlaylab/ivorie/message-scroller';
import { IV_QUESTIONNAIRE_IMPORTS } from '@inlaylab/ivorie/questionnaire';
import { IV_TRACE_IMPORTS } from '@inlaylab/ivorie/trace';
import { IV_PROMPT_INPUT_IMPORTS } from '@inlaylab/ivorie/prompt-input';
import { IvResponse } from '@inlaylab/ivorie/response';
import { IvContextMeter } from '@inlaylab/ivorie/context-meter';
import { IV_COLOR_PICKER_IMPORTS } from '@inlaylab/ivorie/color-picker';
import { IV_DATE_PICKER_IMPORTS } from '@inlaylab/ivorie/date-picker';
import { IV_EDITABLE_IMPORTS } from '@inlaylab/ivorie/editable';
import { IV_FILE_UPLOAD_IMPORTS } from '@inlaylab/ivorie/file-upload';
import { IV_MENTION_IMPORTS } from '@inlaylab/ivorie/mention';
import { IV_NUMBER_FIELD_IMPORTS } from '@inlaylab/ivorie/number-field';
import { IV_PASSWORD_INPUT_IMPORTS } from '@inlaylab/ivorie/password-input';
import { IV_RATING_IMPORTS } from '@inlaylab/ivorie/rating';
import { IV_STEPPER_IMPORTS } from '@inlaylab/ivorie/stepper';
import { IV_TAGS_INPUT_IMPORTS } from '@inlaylab/ivorie/tags-input';
import { IV_TIME_FIELD_IMPORTS } from '@inlaylab/ivorie/time-field';
import { IvReasoning } from '@inlaylab/ivorie/reasoning';
import { IvPlan } from '@inlaylab/ivorie/plan';
import { IvTool } from '@inlaylab/ivorie/tool';
import { IV_SOURCES_IMPORTS } from '@inlaylab/ivorie/sources';
import { IvModelPicker } from '@inlaylab/ivorie/model-picker';
import { IvThemeSwitcher } from '@inlaylab/ivorie/theme-switcher';
import { IvShimmer } from '@inlaylab/ivorie/shimmer';
import { IvRelativeTime } from '@inlaylab/ivorie/relative-time';
import { IV_SUGGESTIONS_IMPORTS } from '@inlaylab/ivorie/suggestions';
import { App } from './app';

@NgModule({
  declarations: [App],
  imports: [
    BrowserModule,
    FormsModule,
    ReactiveFormsModule,
    IvorieModule.forRoot({ tooltipDelay: 300 }),
    ...IV_ACCORDION_IMPORTS,
    ...IV_ALERT_IMPORTS,
    ...IV_ALERT_DIALOG_IMPORTS,
    ...IV_AVATAR_IMPORTS,
    ...IV_BREADCRUMB_IMPORTS,
    ...IV_BUTTON_GROUP_IMPORTS,
    ...IV_CARD_IMPORTS,
    ...IV_CHART_IMPORTS,
    ...IV_COLLAPSIBLE_IMPORTS,
    ...IV_COMBOBOX_IMPORTS,
    ...IV_DIALOG_IMPORTS,
    ...IV_DROPDOWN_MENU_IMPORTS,
    ...IV_FIELD_IMPORTS,
    ...IV_HOVER_CARD_IMPORTS,
    ...IV_INPUT_IMPORTS,
    ...IV_ITEM_IMPORTS,
    ...IV_EMPTY_IMPORTS,
    ...IV_KBD_IMPORTS,
    ...IV_NATIVE_SELECT_IMPORTS,
    ...IV_CONTEXT_MENU_IMPORTS,
    ...IV_MENUBAR_IMPORTS,
    ...IV_NAVIGATION_MENU_IMPORTS,
    ...IV_POPOVER_IMPORTS,
    ...IV_SHEET_IMPORTS,
    ...IV_TOGGLE_GROUP_IMPORTS,
    IvSlider,
    IvToggle,
    ...IV_CAROUSEL_IMPORTS,
    ...IV_COMMAND_IMPORTS,
    ...IV_DRAWER_IMPORTS,
    IvIcon,
    ...IV_INPUT_OTP_IMPORTS,
    ...IV_RESIZABLE_IMPORTS,
    ...IV_PAGINATION_IMPORTS,
    ...IV_RADIO_GROUP_IMPORTS,
    ...IV_SCROLL_AREA_IMPORTS,
    ...IV_SELECT_IMPORTS,
    ...IV_SIDEBAR_IMPORTS,
    ...IV_TABLE_IMPORTS,
    ...IV_DATA_TABLE_IMPORTS,
    ...IV_TABS_IMPORTS,
    ...IV_TOOLTIP_IMPORTS,
    ...IV_SELECT_PICKER_IMPORTS,
    ...IV_ATTACHMENT_IMPORTS,
    ...IV_BUBBLE_IMPORTS,
    ...IV_CODE_BLOCK_IMPORTS,
    ...IV_MARKER_IMPORTS,
    ...IV_MESSAGE_IMPORTS,
    ...IV_MESSAGE_SCROLLER_IMPORTS,
    ...IV_QUESTIONNAIRE_IMPORTS,
    ...IV_TRACE_IMPORTS,
    ...IV_PROMPT_INPUT_IMPORTS,
    IvResponse,
    IvShimmer,
    IvReasoning,
    IvPlan,
    IvTool,
    ...IV_SOURCES_IMPORTS,
    IvModelPicker,
    IvThemeSwitcher,
    IvContextMeter,
    ...IV_COLOR_PICKER_IMPORTS,
    ...IV_DATE_PICKER_IMPORTS,
    ...IV_EDITABLE_IMPORTS,
    ...IV_FILE_UPLOAD_IMPORTS,
    ...IV_MENTION_IMPORTS,
    ...IV_NUMBER_FIELD_IMPORTS,
    ...IV_PASSWORD_INPUT_IMPORTS,
    ...IV_RATING_IMPORTS,
    ...IV_STEPPER_IMPORTS,
    ...IV_TAGS_INPUT_IMPORTS,
    ...IV_TIME_FIELD_IMPORTS,
    IvRelativeTime,
    ...IV_SUGGESTIONS_IMPORTS,
    IvAspectRatio,
    IvBadge,
    IvButton,
    IvCalendar,
    IvCheckbox,
    IvProgress,
    IvBarList,
    IvDelta,
    IvLightField,
    IvTraceWaterfall,
    IvVoiceInput,
    IvJsonViewer,
    IvFlow,
    IvEventCalendar,
    IvFilters,
    IvTour,
    IvSortable,
    IvKanban,
    ...IV_HOTKEYS_IMPORTS,
    ...IV_TOOLBAR_IMPORTS,
    IvTree,
    IvActionBar,
    ...IV_BANNER_IMPORTS,
    IvCopyButton,
    ...IV_DESCRIPTION_LIST_IMPORTS,
    ...IV_SCROLL_SPY_IMPORTS,
    IvStatus,
    ...IV_TIMELINE_IMPORTS,
    IvHeading,
    IvProse,
    IvMarquee,
    IvAnimatedNumber,
    IvTextReveal,
    IvReveal,
    IvPattern,
    IvProgressiveBlur,
    IvConnector,
    IvDeviceFrame,
    IvBackground,
    IvTiltCard,
    IvSpotlight,
    IvBorderBeam,
    IvGauge,
    IvMeter,
    IvSparkline,
    ...IV_STAT_IMPORTS,
    IvTracker,
    IvSeparator,
    IvSkeleton,
    IvSpinner,
    IvSwitch,
    IvToast,
    IvToastContainer,
  ],
  providers: [provideZonelessChangeDetection(), provideIvToast()],
  bootstrap: [App],
})
export class AppModule {}

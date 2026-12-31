import * as _typhonjs_svelte_runtime_base_svelte_util from '@typhonjs-svelte/runtime-base/svelte/util';
import * as _typhonjs_svelte_runtime_base_svelte_store_util from '@typhonjs-svelte/runtime-base/svelte/store/util';
import * as _typhonjs_svelte_runtime_base_svelte_action_dom_style from '@typhonjs-svelte/runtime-base/svelte/action/dom/style';
import * as svelte_action from 'svelte/action';
import * as svelte from 'svelte';

interface $$__sveltets_2_IsomorphicComponent$1<
  Props extends Record<string, any> = any,
  Events extends Record<string, any> = any,
  Slots extends Record<string, any> = any,
  Exports = {},
  Bindings = string,
> {
  new (options: svelte.ComponentConstructorOptions<Props>): svelte.SvelteComponent<Props, Events, Slots> & {
    $$bindings?: Bindings;
  } & Exports;
  (
    internal: unknown,
    props: Props & {
      $$events?: Events;
      $$slots?: Slots;
    },
  ): Exports & {
    $set?: any;
    $on?: any;
  };
  z_$$bindings?: Bindings;
}
type $$__sveltets_2_PropsWithChildren$1<Props, Slots> = Props &
  (Slots extends {
    default: any;
  }
    ? Props extends Record<string, never>
      ? any
      : {
          children?: any;
        }
    : {});
declare const TJSGlassPane: $$__sveltets_2_IsomorphicComponent$1<
  $$__sveltets_2_PropsWithChildren$1<
    {
      background?: string | undefined;
      captureInput?: boolean | undefined;
      closeOnInput?: boolean | undefined;
      id?: string | undefined;
      slotSeparate?: boolean | undefined;
      styles?:
        | {
            [key: string]: string | null;
          }
        | undefined;
      transition?: any;
      inTransition?: any;
      outTransition?: any;
      transitionOptions?: any;
      inTransitionOptions?: Record<string, string> | undefined;
      outTransitionOptions?: Record<string, string> | undefined;
    },
    {
      default: {};
    }
  >,
  {
    'glasspane:close':
      | AnimationEvent
      | ClipboardEvent
      | CompositionEvent
      | DragEvent
      | ErrorEvent
      | Event
      | FocusEvent
      | FormDataEvent
      | InputEvent
      | KeyboardEvent
      | MouseEvent
      | PointerEvent
      | ProgressEvent<EventTarget>
      | SecurityPolicyViolationEvent
      | SubmitEvent
      | ToggleEvent
      | TouchEvent
      | TransitionEvent
      | UIEvent
      | WheelEvent;
    'glasspane:keydown:escape':
      | AnimationEvent
      | ClipboardEvent
      | CompositionEvent
      | DragEvent
      | ErrorEvent
      | Event
      | FocusEvent
      | FormDataEvent
      | InputEvent
      | KeyboardEvent
      | MouseEvent
      | PointerEvent
      | ProgressEvent<EventTarget>
      | SecurityPolicyViolationEvent
      | SubmitEvent
      | ToggleEvent
      | TouchEvent
      | TransitionEvent
      | UIEvent
      | WheelEvent;
    'glasspane:pointerdown':
      | AnimationEvent
      | ClipboardEvent
      | CompositionEvent
      | DragEvent
      | ErrorEvent
      | Event
      | FocusEvent
      | FormDataEvent
      | InputEvent
      | KeyboardEvent
      | MouseEvent
      | PointerEvent
      | ProgressEvent<EventTarget>
      | SecurityPolicyViolationEvent
      | SubmitEvent
      | ToggleEvent
      | TouchEvent
      | TransitionEvent
      | UIEvent
      | WheelEvent;
  } & {
    [evt: string]: CustomEvent<any>;
  },
  {
    default: {};
  },
  {},
  string
>;
type TJSGlassPane = InstanceType<typeof TJSGlassPane>;

interface $$__sveltets_2_IsomorphicComponent<
  Props extends Record<string, any> = any,
  Events extends Record<string, any> = any,
  Slots extends Record<string, any> = any,
  Exports = {},
  Bindings = string,
> {
  new (options: svelte.ComponentConstructorOptions<Props>): svelte.SvelteComponent<Props, Events, Slots> & {
    $$bindings?: Bindings;
  } & Exports;
  (
    internal: unknown,
    props: Props & {
      $$events?: Events;
      $$slots?: Slots;
    },
  ): Exports & {
    $set?: any;
    $on?: any;
  };
  z_$$bindings?: Bindings;
}
type $$__sveltets_2_PropsWithChildren<Props, Slots> = Props &
  (Slots extends {
    default: any;
  }
    ? Props extends Record<string, never>
      ? any
      : {
          children?: any;
        }
    : {});
declare const TJSScrollContainer: $$__sveltets_2_IsomorphicComponent<
  $$__sveltets_2_PropsWithChildren<
    {
      container?: TJSScrollContainerData | undefined;
      allowTabFocus?: boolean | undefined;
      attach?: svelte_action.Action<HTMLElement, undefined, any> | undefined;
      keyPropagate?: boolean | undefined;
      gutterStable?: boolean | undefined;
      onContextMenu?: ((data: { event: KeyboardEvent | PointerEvent }) => void) | undefined;
      padToVisualEdge?: _typhonjs_svelte_runtime_base_svelte_action_dom_style.VisualEdgeSides | undefined;
      scrollLeft?: _typhonjs_svelte_runtime_base_svelte_store_util.MinimalWritable<number> | undefined;
      scrollTop?: _typhonjs_svelte_runtime_base_svelte_store_util.MinimalWritable<number> | undefined;
      styles?:
        | {
            [key: string]: string | null;
          }
        | undefined;
    },
    {
      default: {};
    }
  >,
  {
    [evt: string]: CustomEvent<any>;
  },
  {
    default: {};
  },
  {},
  string
>;
type TJSScrollContainer = InstanceType<typeof TJSScrollContainer>;

type TJSScrollContainerData = {
  /**
   * When true, the scroll container is keyboard navigation focusable.
   */
  allowTabFocus?: boolean;
  /**
   * Optional Svelte action to attach to scroll container element.
   */
  attach?: svelte_action.Action;
  /**
   * By default, the scroll container stops propagation of all keys that are
   * related to keyboard scrolling accessibility. When true, the scroll container will not capture scrolling key events.
   */
  keyPropagate?: boolean;
  /**
   * When true, the scrollbar gutter is set to `stable`. This is a convenience
   * for automatic configuration without a wrapping element to set a CSS variable.
   */
  gutterStable?: boolean;
  /**
   * Callback to handle context menu
   * presses.
   */
  onContextMenu?: (data: { event: KeyboardEvent | PointerEvent }) => void;
  /**
   * When true, the
   * inline styles for padding of the parent element to the scroll container element is adjusted for any visual edge
   * insets / border image applied to the parent element allowing the scroll container to take up the entire visual
   * content space. You may also specify specific sides for application of visual edge padding inset constraints.
   */
  padToVisualEdge?: _typhonjs_svelte_runtime_base_svelte_action_dom_style.VisualEdgeSides;
  /**
   * A Svelte store that serializes
   * the scroll left position of the scrollable container.
   */
  scrollLeft?: _typhonjs_svelte_runtime_base_svelte_store_util.MinimalWritable<number>;
  /**
   * A Svelte store that serializes
   * the scroll top position of the scrollable container.
   */
  scrollTop?: _typhonjs_svelte_runtime_base_svelte_store_util.MinimalWritable<number>;
  /**
   * Inline styles to assign to the container.
   */
  styles?: {
    [key: string]: string | null;
  };
  /**
   * A svelte component configuration object
   * used as the content component when there is no slotted component defined.
   */
  svelte?: _typhonjs_svelte_runtime_base_svelte_util.TJSSvelte.Config.Embed;
};

export { TJSGlassPane, TJSScrollContainer };
export type { TJSScrollContainerData };

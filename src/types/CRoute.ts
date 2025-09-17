import { LazyExoticComponent, ComponentType } from "react";

interface CRoute {
  path: string;
  name?: string;
  exact?: boolean | undefined;
  component?: LazyExoticComponent<ComponentType<any>> | ComponentType<any>; // Component to render, either a regular or lazy-loaded component.
}

export default CRoute;

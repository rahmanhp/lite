import { GearStrokeIcon, HomeSolidIcon, HomeStrokeIcon } from "@liteds/icons-react-native";
import { BottomTabBar, BottomTabBarItem } from "@/components/ui/bottom-tab-bar";

<BottomTabBar aria-label="Main">
  <BottomTabBarItem
    label="Home"
    icon={<HomeStrokeIcon />}
    activeIcon={<HomeSolidIcon />}
    active={tab === "home"}
    onPress={() => setTab("home")}
  />
  <BottomTabBarItem label="Settings" icon={<GearStrokeIcon />} active={tab === "settings"} onPress={() => setTab("settings")} />
</BottomTabBar>

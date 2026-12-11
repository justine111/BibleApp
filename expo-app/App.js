import React, { useState, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BibleProvider, useBible } from './src/context/BibleContext';
import HomeScreen from './src/screens/HomeScreen';
import ReaderScreen from './src/screens/ReaderScreen';
import StoriesScreen from './src/screens/StoriesScreen';
import SearchScreen from './src/screens/SearchScreen';
import SavedScreen from './src/screens/SavedScreen';
import StoryVideoPlayer from './src/components/StoryVideoPlayer';

const Tab = createBottomTabNavigator();

function AppShell() {
  const { theme, themeId, openChapter } = useBible();
  const [activeStory, setActiveStory] = useState(null);
  const navRef = useRef(null);

  return (
    <NavigationContainer ref={navRef}>
      <StatusBar style={themeId === 'dark' ? 'light' : 'dark'} />
      <Tab.Navigator
        screenOptions={({ route }) => ({
          headerStyle: { backgroundColor: theme.surface },
          headerTintColor: theme.text,
          tabBarStyle: {
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
          },
          tabBarActiveTintColor: theme.accent,
          tabBarInactiveTintColor: theme.muted,
          tabBarIcon: ({ color, size }) => {
            const icons = {
              Home: 'home-outline',
              Read: 'book-outline',
              Stories: 'film-outline',
              Search: 'search-outline',
              Saved: 'bookmark-outline',
            };
            return <Ionicons name={icons[route.name] || 'ellipse-outline'} size={size} color={color} />;
          },
        })}
      >
        <Tab.Screen name="Home">
          {(props) => <HomeScreen {...props} onOpenStory={setActiveStory} />}
        </Tab.Screen>
        <Tab.Screen name="Read" component={ReaderScreen} options={{ title: 'Scripture' }} />
        <Tab.Screen name="Stories">
          {(props) => <StoriesScreen {...props} onOpenStory={setActiveStory} />}
        </Tab.Screen>
        <Tab.Screen name="Search" component={SearchScreen} />
        <Tab.Screen name="Saved" component={SavedScreen} />
      </Tab.Navigator>

      <StoryVideoPlayer
        story={activeStory}
        visible={Boolean(activeStory)}
        onClose={() => setActiveStory(null)}
        onReadChapter={(bookId, chapter) => {
          openChapter(bookId, chapter);
          navRef.current?.navigate('Read');
        }}
      />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <BibleProvider>
        <AppShell />
      </BibleProvider>
    </SafeAreaProvider>
  );
}

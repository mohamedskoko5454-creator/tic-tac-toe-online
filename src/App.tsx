/**
 * Saadoun Hub - App Component
 * 
 * The root component of the application.
 * Sets up React Router and providers.
 */

import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ThemeProvider } from "./context/ThemeContext";
import { AuthProvider } from "./context/AuthContext";

// Pages
import GamesHub from "./pages/GamesHub";
import XOHub from "./pages/XOHub";
import ProfilePage from "./pages/ProfilePage";
import TruthDareGame from "./pages/TruthDareGame";
import SpyGame from "./pages/SpyGame";
import RPSGame from "./pages/RPSGame";
import WordGuessGame from "./pages/WordGuessGame";
import MemoryGame from "./pages/MemoryGame";
import ReactionGame from "./pages/ReactionGame";
import NumberGuessGame from "./pages/NumberGuessGame";
import QuizGame from "./pages/QuizGame";
import FriendsPage from "./pages/FriendsPage";
import DailyChallengesPage from "./pages/DailyChallengesPage";
import LuckyWheelPage from "./pages/LuckyWheelPage";
import ShopPage from "./pages/ShopPage";
import SettingsPage from "./pages/SettingsPage";
import CommunityPage from "./pages/CommunityPage";
import SongGuessGame from "./pages/SongGuessGame";
import WouldYouRatherGame from "./pages/WouldYouRatherGame";
import MathRaceGame from "./pages/MathRaceGame";
import ColorMatchGame from "./pages/ColorMatchGame";
import HangmanGame from "./pages/HangmanGame";
import EmojiGuessGame from "./pages/EmojiGuessGame";
import WordScrambleGame from "./pages/WordScrambleGame";
import NeverHaveIEverGame from "./pages/NeverHaveIEverGame";
import LuckGamesPage from "./pages/LuckGamesPage";
import MessagesPage from "./pages/MessagesPage";
import DominoGame from "./pages/DominoGame";
import WhackAMoleGame from "./pages/WhackAMoleGame";
import FlappyBirdGame from "./pages/FlappyBirdGame";
import SpaceShooterGame from "./pages/SpaceShooterGame";
import PianoTilesGame from "./pages/PianoTilesGame";
import DinoGame from "./pages/DinoGame";
import HidingGame from "./pages/HidingGame";
import Connect4Game from "./pages/Connect4Game";
import CheckersGame from "./pages/CheckersGame";
import UnoGame from "./pages/UnoGame";
import ChessGame from "./pages/ChessGame";
import Game2048 from "./pages/Game2048";
import SnakeGame from "./pages/SnakeGame";
import LiarsGame from "./pages/LiarsGame";
import GuessAnswerGame from "./pages/GuessAnswerGame";
import SpeedTapGame from "./pages/SpeedTapGame";
import ColorTapGame from "./pages/ColorTapGame";
import QuickQuizGame from "./pages/QuickQuizGame";
import HigherLowerGame from "./pages/HigherLowerGame";
import NumberMemoryGame from "./pages/NumberMemoryGame";
import WordChainGame from "./pages/WordChainGame";
import TrueFalseGame from "./pages/TrueFalseGame";
import ScratchCardGame from "./pages/ScratchCardGame";
import MatchPairsGame from "./pages/MatchPairsGame";
import EmojiPuzzleGame from "./pages/EmojiPuzzleGame";
import ReactionTimeGame from "./pages/ReactionTimeGame";
import NotFound from "./pages/NotFound";

// Components
import Game from "./components/Game";
import AIGame from "./components/AIGame";
import BottomNav from "./components/BottomNav";
import ScrollToTop from "./components/ScrollToTop";
import AppWrapper from "./components/AppWrapper";

// Services
import { initializeUser, cleanupUser } from "./services/friendsService";

// Initialize user on app start
initializeUser().catch(console.error);

// Cleanup on app close
window.addEventListener('beforeunload', () => {
  cleanupUser().catch(console.error);
});

// Create a QueryClient instance for React Query
const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <ThemeProvider>
        <TooltipProvider>
          {/* Toast notifications */}
          <Toaster />
          <Sonner />

          {/* Router setup */}
          <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
            <AppWrapper>
              <ScrollToTop />
              <div className="pb-24">
                <Routes>
                  {/* Games Hub - Main landing page */}
                  <Route path="/" element={<GamesHub />} />

                  {/* XO Game Routes */}
                  <Route path="/xo" element={<XOHub />} />
                  <Route path="/ai" element={<AIGame />} />
                  <Route path="/game/:roomId" element={<Game />} />

                  {/* Party Games */}
                  <Route path="/truth-dare" element={<TruthDareGame />} />
                  <Route path="/spy" element={<SpyGame />} />
                  <Route path="/rps" element={<RPSGame />} />
                  <Route path="/word-guess" element={<WordGuessGame />} />

                  {/* Single Player Games */}
                  <Route path="/memory" element={<MemoryGame />} />
                  <Route path="/reaction" element={<ReactionGame />} />
                  <Route path="/number-guess" element={<NumberGuessGame />} />
                  <Route path="/quiz" element={<QuizGame />} />
                  <Route path="/song-guess" element={<SongGuessGame />} />
                  <Route path="/math-race" element={<MathRaceGame />} />
                  <Route path="/color-match" element={<ColorMatchGame />} />
                  <Route path="/hangman" element={<HangmanGame />} />
                  <Route path="/emoji-guess" element={<EmojiGuessGame />} />
                  <Route path="/word-scramble" element={<WordScrambleGame />} />

                  {/* Party Games */}
                  <Route path="/would-you-rather" element={<WouldYouRatherGame />} />
                  <Route path="/liars" element={<LiarsGame />} />
                  <Route path="/guess-answer" element={<GuessAnswerGame />} />
                  <Route path="/speed-tap" element={<SpeedTapGame />} />
                  <Route path="/color-tap" element={<ColorTapGame />} />
                  <Route path="/quick-quiz" element={<QuickQuizGame />} />
                  <Route path="/higher-lower" element={<HigherLowerGame />} />
                  <Route path="/number-memory" element={<NumberMemoryGame />} />
                  <Route path="/word-chain" element={<WordChainGame />} />
                  <Route path="/true-false" element={<TrueFalseGame />} />
                  <Route path="/scratch-card" element={<ScratchCardGame />} />
                  <Route path="/match-pairs" element={<MatchPairsGame />} />
                  <Route path="/emoji-puzzle" element={<EmojiPuzzleGame />} />
                  <Route path="/reaction-time" element={<ReactionTimeGame />} />
                  <Route path="/never-have-i-ever" element={<NeverHaveIEverGame />} />
                  <Route path="/luck-games" element={<LuckGamesPage />} />
                  <Route path="/whack-a-mole" element={<WhackAMoleGame />} />
                  <Route path="/flappy-bird" element={<FlappyBirdGame />} />
                  <Route path="/space-shooter" element={<SpaceShooterGame />} />
                  <Route path="/piano-tiles" element={<PianoTilesGame />} />
                  <Route path="/dino-run" element={<DinoGame />} />
                  <Route path="/hiding-game" element={<HidingGame />} />

                  {/* Classic Board Games */}
                  <Route path="/domino" element={<DominoGame />} />
                  <Route path="/connect4" element={<Connect4Game />} />
                  <Route path="/checkers" element={<CheckersGame />} />
                  <Route path="/uno" element={<UnoGame />} />
                  <Route path="/chess" element={<ChessGame />} />
                  <Route path="/2048" element={<Game2048 />} />
                  <Route path="/snake" element={<SnakeGame />} />

                  {/* Social & Features */}
                  <Route path="/friends" element={<FriendsPage />} />
                  <Route path="/challenges" element={<DailyChallengesPage />} />
                  <Route path="/wheel" element={<LuckyWheelPage />} />
                  <Route path="/lucky-wheel" element={<LuckyWheelPage />} />
                  <Route path="/shop" element={<ShopPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/community" element={<CommunityPage />} />
                  <Route path="/messages" element={<MessagesPage />} />
                  <Route path="/messages/:friendId" element={<MessagesPage />} />

                  {/* Profile */}
                  <Route path="/profile" element={<ProfilePage />} />

                  {/* 404 */}
                  <Route path="*" element={<NotFound />} />
                </Routes>

                {/* Bottom Navigation */}
                <BottomNav />
              </div>
            </AppWrapper>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;

package com.vektra.app

import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test

class BotGameGuardTest {
    @Test
    fun `Chess-com game screens use the package and an activity name`() {
        assertTrue(BotGameGuard.isChessGame("com.chess", "com.chess.features.versusbots.game.BotGameActivityV2"))
        assertTrue(BotGameGuard.isChessGame("com.chess", "com.chess.realchess.ui.game.RealGameActivity"))
        assertTrue(BotGameGuard.isChessGame("com.chess", "com.chess.someNewGameActivity"))
        assertFalse(BotGameGuard.isChessGame("com.chess", null))
        assertFalse(BotGameGuard.isChessGame("com.example", "com.chess.realchess.ui.game.RealGameActivity"))
    }

    @Test
    fun `a game with a coach is told apart by the coach's picture`() {
        assertTrue(BotGameGuard.isCoachGame(ScreenDump("coach-game.xml").labels))
        assertFalse(BotGameGuard.isCoachGame(ScreenDump("bot-game.xml").labels))
    }
}

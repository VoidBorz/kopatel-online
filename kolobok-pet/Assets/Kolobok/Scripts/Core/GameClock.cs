namespace Kolobok.Core
{
    /// <summary>Единый игровой тайминг для всех систем (нужды, рост растений).</summary>
    public static class GameClock
    {
        /// <summary>1 игровой час = 2 реальные минуты.</summary>
        public static float GameHoursPerSecond = 1f / 120f;
    }
}

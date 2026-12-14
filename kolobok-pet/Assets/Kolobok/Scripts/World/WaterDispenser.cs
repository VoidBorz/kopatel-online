using UnityEngine;

namespace Kolobok.World
{
    /// <summary>Поилка/миска с водой, пополняется автоматически (водопровод).</summary>
    public class WaterDispenser : MonoBehaviour
    {
        public float water = 5f;
        public float refillPerSecond = 0.5f;

        public bool HasWater => water >= 1f;

        public bool TryDrinkOnce()
        {
            if (water < 1f) return false;
            water -= 1f;
            return true;
        }

        void Update() { water = Mathf.Min(10f, water + refillPerSecond * Time.deltaTime); }
    }
}

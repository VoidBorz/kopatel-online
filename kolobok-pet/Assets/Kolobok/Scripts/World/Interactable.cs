using UnityEngine;

namespace Kolobok.World
{
    /// <summary>Точка взаимодействия питомца с предметом комнаты.</summary>
    public class Interactable : MonoBehaviour
    {
        public enum Kind { Bowl, Water, Bed, Cooker, Bathtub, Toy, Farm, Pet }

        public Kind kind;
        [Tooltip("Куда встаёт питомец рядом с предметом.")]
        public Vector3 standOffset = new Vector3(0f, 0f, -0.6f);

        public Vector3 StandPoint()
        {
            return transform.position + standOffset;
        }
    }
}

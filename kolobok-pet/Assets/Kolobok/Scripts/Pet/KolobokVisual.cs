using UnityEngine;

namespace Kolobok.Pet
{
    /// <summary>
    /// Внешность прототипа: жёлтый шар-колобок с глазами, щёчками, ротиком и хвостиком.
    /// Дыхание, мигание, движение хвоста; цвет и рот отражают эмоции.
    /// </summary>
    public class KolobokVisual : MonoBehaviour
    {
        public Data.PetInfo info;
        public Core.NeedsSystem needs;
        public KolobokController controller;

        Transform _body, _tail, _eyeL, _eyeR, _mouth, _cheekL, _cheekR;
        Material _bodyMat, _mouthMat;
        float _blinkTimer = 2f;
        bool _eyesClosed;

        void Start() => Build();

        [ContextMenu("Rebuild Visual")]
        public void Build()
        {
            Color bodyColor = info != null ? info.bodyColor : new Color(1f, 0.85f, 0.2f);
            float r = info != null ? info.bodyRadius : 0.35f;

            var bodyGo = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            bodyGo.name = "Body";
            bodyGo.transform.SetParent(transform, false);
            bodyGo.transform.localScale = Vector3.one * r * 2f;
            _bodyMat = bodyGo.GetComponent<Renderer>().material;
            _bodyMat.color = bodyColor;
            _body = bodyGo.transform;

            _eyeL = Sphere("EyeL", new Vector3(-r * 0.35f, r * 0.25f, r * 0.8f), 0.07f, Color.black, _body);
            _eyeR = Sphere("EyeR", new Vector3(r * 0.35f, r * 0.25f, r * 0.8f), 0.07f, Color.black, _body);
            _cheekL = Sphere("CheekL", new Vector3(-r * 0.6f, 0f, r * 0.6f), 0.09f, new Color(1f, 0.5f, 0.5f), _body);
            _cheekR = Sphere("CheekR", new Vector3(r * 0.6f, 0f, r * 0.6f), 0.09f, new Color(1f, 0.5f, 0.5f), _body);

            var mouthGo = GameObject.CreatePrimitive(PrimitiveType.Cube);
            mouthGo.name = "Mouth";
            mouthGo.transform.SetParent(_body, false);
            mouthGo.transform.localPosition = new Vector3(0, -r * 0.25f, r * 0.9f);
            mouthGo.transform.localScale = new Vector3(0.25f, 0.03f, 0.02f);
            _mouthMat = mouthGo.GetComponent<Renderer>().material;
            _mouthMat.color = new Color(0.4f, 0.1f, 0.1f);
            _mouth = mouthGo.transform;

            var tailGo = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            tailGo.name = "Tail";
            tailGo.transform.SetParent(transform, false);
            tailGo.transform.localPosition = new Vector3(0, r * 0.3f, -r * 0.9f);
            tailGo.transform.localScale = Vector3.one * 0.16f;
            tailGo.GetComponent<Renderer>().material.color = bodyColor * 0.9f;
            _tail = tailGo.transform;
        }

        static Transform Sphere(string name, Vector3 localPos, float size, Color color, Transform parent)
        {
            var go = GameObject.CreatePrimitive(PrimitiveType.Sphere);
            go.name = name;
            go.transform.SetParent(parent, false);
            go.transform.localPosition = localPos;
            go.transform.localScale = Vector3.one * size * 2f;
            go.GetComponent<Renderer>().material.color = color;
            return go.transform;
        }

        void Update()
        {
            if (_body == null || needs == null) return;

            Breath();
            Blink();
            TailWag();
            Expression();
        }

        void Breath()
        {
            float phase = Mathf.Sin(Time.time * 2f) * 0.03f;
            float r = info != null ? info.bodyRadius : 0.35f;
            _body.localScale = Vector3.one * r * 2f * (1f + phase);
        }

        void Blink()
        {
            _blinkTimer -= Time.deltaTime;
            if (_blinkTimer <= 0f)
            {
                _eyesClosed = !_eyesClosed;
                _blinkTimer = _eyesClosed ? 0.12f : Random.Range(2f, 5f);
            }
            float eyeScale = _eyesClosed ? 0.02f : 0.14f;
            _eyeL.localScale = new Vector3(eyeScale, eyeScale, eyeScale);
            _eyeR.localScale = new Vector3(eyeScale, eyeScale, eyeScale);
        }

        void TailWag()
        {
            bool happy = needs.mood > 0.5f;
            float speed = happy ? 8f : 2f;
            float amp = happy ? 0.08f : 0.02f;
            _tail.localPosition = new Vector3(Mathf.Sin(Time.time * speed) * amp,
                (info != null ? info.bodyRadius : 0.35f) * 0.3f,
                -(info != null ? info.bodyRadius : 0.35f) * 0.9f);
        }

        void Expression()
        {
            float r = info != null ? info.bodyRadius : 0.35f;

            float brightness = Mathf.Lerp(0.55f, 1f, needs.mood);
            var baseColor = info != null ? info.bodyColor : new Color(1f, 0.85f, 0.2f);
            _bodyMat.color = baseColor * brightness;

            bool sleeping = controller != null && controller.Current == KolobokController.Activity.Sleeping;
            if (sleeping)
            {
                _mouth.localScale = new Vector3(0.12f, 0.02f, 0.02f);
                _eyeL.localScale = Vector3.zero; _eyeR.localScale = Vector3.zero;
            }
            else if (needs.hunger < 0.3f || needs.mood < 0.3f)
            {
                _mouth.localScale = new Vector3(0.2f, 0.05f, 0.02f);
                _mouthMat.color = new Color(0.5f, 0.1f, 0.1f);
            }
            else
            {
                _mouth.localScale = new Vector3(0.25f, 0.03f, 0.02f);
                _mouthMat.color = new Color(0.4f, 0.1f, 0.1f);
            }
        }
    }
}

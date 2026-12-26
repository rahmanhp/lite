/**
 * The emoji Emoji Picker offers: about 576 common ones in eight groups, with their Unicode names and a few more words
 * to find them by. Pass your own `groups` to offer others.
 */
export type Emoji = {
  emoji: string;
  name: string;
  /** More words to find it by. */
  words?: string;
};

export type EmojiGroup = { id: string; label: string; emojis: Emoji[] };

/** "emoji name|more words" per line. */
export const read = (id: string, label: string, lines: string): EmojiGroup => ({
  id,
  label,
  emojis: lines
    .trim()
    .split("\n")
    .map((line) => {
      const at = line.indexOf(" ");
      const [name = "", words] = line.slice(at + 1).split("|");
      return { emoji: line.slice(0, at), name, words };
    }),
});

export const EMOJI_GROUPS: EmojiGroup[] = [
  read(
    "smileys",
    "Smileys",
    `
😀 grinning face
😃 smiling face with open mouth
😄 smiling face with open mouth and smiling eyes
😁 grinning face with smiling eyes
😆 smiling face with open mouth and tightly-closed eyes
😅 smiling face with open mouth and cold sweat
🤣 rolling on the floor laughing|lol laugh
😂 face with tears of joy|lol laugh
🙂 slightly smiling face
🙃 upside-down face
😉 winking face
😊 smiling face with smiling eyes
😇 smiling face with halo
🥰 smiling face with smiling eyes and three hearts
😍 smiling face with heart-shaped eyes|love
🤩 grinning face with star eyes
😘 face throwing a kiss
😗 kissing face
😚 kissing face with closed eyes
😙 kissing face with smiling eyes
😋 face savouring delicious food
😛 face with stuck-out tongue
😜 face with stuck-out tongue and winking eye
🤪 grinning face with one large and one small eye
😝 face with stuck-out tongue and tightly-closed eyes
🤑 money-mouth face
🤗 hugging face
🤭 smiling face with smiling eyes and hand covering mouth
🤫 face with finger covering closed lips
🤔 thinking face|think
🤐 zipper-mouth face
🤨 face with one eyebrow raised
😐 neutral face
😑 expressionless face
😶 face without mouth
😏 smirking face
😒 unamused face
🙄 face with rolling eyes
😬 grimacing face
😌 relieved face
😔 pensive face
😪 sleepy face
🤤 drooling face
😴 sleeping face
😷 face with medical mask
🤒 face with thermometer
🤕 face with head-bandage
🤢 nauseated face
🤮 face with open mouth vomiting
🤧 sneezing face
🥵 overheated face
🥶 freezing face
🥴 face with uneven eyes and wavy mouth
😵 dizzy face
🤯 shocked face with exploding head
🤠 face with cowboy hat
🥳 face with party horn and party hat|party birthday
😎 smiling face with sunglasses|cool
🤓 nerd face
🧐 face with monocle
😕 confused face
😟 worried face
🙁 slightly frowning face
😮 face with open mouth
😯 hushed face
😲 astonished face
😳 flushed face
🥺 face with pleading eyes
😦 frowning face with open mouth
😧 anguished face
😨 fearful face
😰 face with open mouth and cold sweat
😥 disappointed but relieved face
😢 crying face|sad
😭 loudly crying face|cry sad
😱 face screaming in fear
😖 confounded face
😣 persevering face
😞 disappointed face
😓 face with cold sweat
😩 weary face
😫 tired face
🥱 yawning face
😤 face with look of triumph
😡 pouting face|angry
😠 angry face
🤬 serious face with symbols covering mouth
😈 smiling face with horns
💀 skull
💩 pile of poo
🤡 clown face
👻 ghost
👽 extraterrestrial alien
🤖 robot face
😺 smiling cat face with open mouth
😸 grinning cat face with smiling eyes
😹 cat face with tears of joy
😻 smiling cat face with heart-shaped eyes
`,
  ),
  read(
    "people",
    "People",
    `
👋 waving hand|hello wave bye
🤚 raised back of hand
🖐️ raised hand with fingers splayed
✋ raised hand
🖖 raised hand with part between middle and ring fingers
👌 ok hand
🤏 pinching hand
✌️ victory hand
🤞 hand with index and middle fingers crossed
🤟 i love you hand
🤘 sign of the horns
🤙 call me hand
👈 left pointing backhand index
👉 right pointing backhand index
👆 up pointing backhand index
👇 down pointing backhand index
☝️ up pointing index
👍 thumbs up|like yes approve
👎 thumbs down|dislike no
✊ raised fist
👊 oncoming fist
🤛 left-facing fist
🤜 right-facing fist
👏 clapping hands|clap bravo
🙌 person raising both hands in celebration|hooray
👐 open hands
🤲 palms up together
🤝 handshake|deal agree
🙏 folded hands|please thanks pray
✍️ writing hand
💅 nail polish
🤳 selfie
💪 flexed biceps|strong
👂 ear
👃 nose
🧠 brain
👀 eyes|look
👁️ eye
👄 mouth
👶 baby
🧒 child
👦 boy
👧 girl
🧑 adult
👨 man
👩 woman
🧓 older adult
👴 older man
👵 older woman
🙅 face with no good gesture
🙆 face with ok gesture
💁 information desk person
🙋 happy person raising one hand
🙇 person bowing deeply
🤦 face palm
🤷 shrug
👮 police officer
👷 construction worker
👑 crown
💃 dancer
🕺 man dancing
🚶 pedestrian
🏃 runner
🧘 person in lotus position
🛀 bath
👪 family
👥 busts in silhouette
`,
  ),
  read(
    "nature",
    "Animals and nature",
    `
🐶 dog face
🐱 cat face
🐭 mouse face
🐹 hamster face
🐰 rabbit face
🦊 fox face
🐻 bear face
🐼 panda face
🐨 koala
🐯 tiger face
🦁 lion face
🐮 cow face
🐷 pig face
🐸 frog face
🐵 monkey face
🐔 chicken
🐧 penguin
🐦 bird
🐤 baby chick
🦆 duck
🦅 eagle
🦉 owl
🐺 wolf face
🐴 horse face
🦄 unicorn face
🐝 honeybee
🐛 bug|insect
🦋 butterfly
🐌 snail
🐞 lady beetle
🐜 ant
🐢 turtle
🐍 snake
🐙 octopus
🦀 crab
🐠 tropical fish
🐬 dolphin
🐳 spouting whale
🦈 shark
🐘 elephant
🦒 giraffe face
🐪 dromedary camel
🐈 cat
🐇 rabbit
🌵 cactus
🎄 christmas tree
🌲 evergreen tree
🌳 deciduous tree
🌴 palm tree
🌱 seedling
🌿 herb
🍀 four leaf clover
🍁 maple leaf
🍂 fallen leaf
🌷 tulip
🌹 rose
🌻 sunflower
🌸 cherry blossom
🌼 blossom
🌍 earth globe europe-africa
🌙 crescent moon
⭐ star
🌟 glowing star
✨ sparkles|new magic
⚡ high voltage
🔥 fire|hot lit
🌈 rainbow
☀️ sun
⛅ sun behind cloud
☁️ cloud
🌧️ cloud with rain
❄️ snowflake
⛄ snowman without snow
💧 droplet
🌊 water wave
`,
  ),
  read(
    "food",
    "Food and drink",
    `
🍏 green apple
🍎 red apple
🍐 pear
🍊 tangerine
🍋 lemon
🍌 banana
🍉 watermelon
🍇 grapes
🍓 strawberry
🍒 cherries
🍑 peach
🥭 mango
🍍 pineapple
🥥 coconut
🥝 kiwifruit
🍅 tomato
🍆 aubergine
🥑 avocado
🥦 broccoli
🥕 carrot
🌽 ear of maize
🌶️ hot pepper
🥔 potato
🍞 bread
🥐 croissant
🥖 baguette bread
🧀 cheese wedge
🥚 egg
🍳 cooking
🥞 pancakes
🥓 bacon
🍗 poultry leg
🍔 hamburger
🍟 french fries
🍕 slice of pizza
🌭 hot dog
🥪 sandwich
🌮 taco
🌯 burrito
🥗 green salad
🍝 spaghetti
🍜 steaming bowl
🍲 pot of food
🍛 curry and rice
🍣 sushi
🍱 bento box
🍤 fried shrimp
🍙 rice ball
🍚 cooked rice
🍢 oden
🍡 dango
🍦 soft ice cream
🍰 shortcake
🎂 birthday cake
🧁 cupcake
🍭 lollipop
🍫 chocolate bar
🍿 popcorn
🍩 doughnut
🍪 cookie
🍯 honey pot
🥛 glass of milk
☕ hot drink|coffee
🍵 teacup without handle
🥤 cup with straw
🧋 bubble tea
🍺 beer mug|beer
🍷 wine glass
🍸 cocktail glass
🍹 tropical drink
🥂 clinking glasses
🍽️ fork and knife with plate
`,
  ),
  read(
    "activities",
    "Activities",
    `
⚽ soccer ball
🏀 basketball and hoop
🏈 american football
⚾ baseball
🎾 tennis racquet and ball
🏐 volleyball
🏉 rugby football
🎱 billiards
🏓 table tennis paddle and ball
🏸 badminton racquet and shuttlecock
🥅 goal net
🏒 ice hockey stick and puck
🏏 cricket bat and ball
⛳ flag in hole
🏹 bow and arrow
🎣 fishing pole and fish
🥊 boxing glove
🥋 martial arts uniform
🎽 running shirt with sash
🛹 skateboard
🎿 ski and ski boot
⛷️ skier
🏂 snowboarder
🏋️ weight lifter
🤸 person doing cartwheel
🏄 surfer
🏊 swimmer
🚴 bicyclist
🏆 trophy
🥇 first place medal
🥈 second place medal
🥉 third place medal
🏅 sports medal
🎖️ military medal
🎫 ticket
🎭 performing arts
🎨 artist palette
🎬 clapper board
🎤 microphone
🎧 headphone
🎼 musical score
🎹 musical keyboard
🥁 drum with drumsticks
🎷 saxophone
🎺 trumpet
🎸 guitar
🎻 violin
🎲 game die
🎯 direct hit
🎳 bowling
🎮 video game
🧩 jigsaw puzzle piece
🎉 party popper|party celebrate congratulations
🎊 confetti ball
🎈 balloon
🎁 wrapped present
`,
  ),
  read(
    "travel",
    "Travel and places",
    `
🚗 automobile
🚕 taxi
🚙 recreational vehicle
🚌 bus
🏎️ racing car
🚓 police car
🚑 ambulance
🚒 fire engine
🚚 delivery truck
🚜 tractor
🛵 motor scooter
🏍️ racing motorcycle
🚲 bicycle
🛴 scooter
🚨 police cars revolving light
🚆 train
🚇 metro
🚄 high-speed train
✈️ airplane
🛫 airplane departure
🛬 airplane arriving
🚀 rocket|launch ship
🛸 flying saucer
🚁 helicopter
⛵ sailboat
🚤 speedboat
🚢 ship
⚓ anchor
⛽ fuel pump
🚦 vertical traffic light
🗺️ world map
🗽 statue of liberty
🗼 tokyo tower
🏰 european castle
🏟️ stadium
🎡 ferris wheel
🎢 roller coaster
⛲ fountain
🏖️ beach with umbrella
🏝️ desert island
🏔️ snow capped mountain
⛰️ mountain
🌋 volcano
🏕️ camping
🏠 house building|home
🏡 house with garden
🏢 office building
🏥 hospital
🏦 bank
🏨 hotel
🏪 convenience store
🏫 school
🕌 mosque
⛪ church
🛕 hindu temple
🌃 night with stars
🌅 sunrise
🌆 cityscape at dusk
`,
  ),
  read(
    "objects",
    "Objects",
    `
⌚ watch
📱 mobile phone|phone
💻 laptop|computer
⌨️ keyboard
🖥️ desktop computer
🖨️ printer
📷 camera
📹 video camera
🎥 movie camera
📞 telephone receiver
📺 television
📻 radio
🎙️ studio microphone
⏱️ stopwatch
⏰ alarm clock
⌛ hourglass
🔋 battery
🔌 electric plug
💡 electric light bulb|idea
🔦 electric torch
🕯️ candle
💸 money with wings
💵 banknote with dollar
💳 credit card
💎 gem stone
⚖️ scales
🔧 wrench
🔨 hammer
⚙️ gear
🧲 magnet
💣 bomb
🔪 hocho
🛡️ shield
🔮 crystal ball
🔭 telescope
🔬 microscope
💊 pill
💉 syringe
🧬 dna double helix
🧹 broom
🧺 basket
🧻 roll of paper
🚿 shower
🧼 bar of soap
🔑 key
🚪 door
🛋️ couch and lamp
🛏️ bed
🧸 teddy bear
🛍️ shopping bags
🛒 shopping trolley
📦 package
✉️ envelope
📩 envelope with downwards arrow above
📅 calendar
📈 chart with upwards trend
📉 chart with downwards trend
📊 bar chart
📋 clipboard
📌 pushpin
📎 paperclip
📏 straight ruler
✂️ scissors
🗑️ wastebasket
🔒 lock
🔓 open lock
🔍 left-pointing magnifying glass
📚 books
📖 open book
📝 memo
✏️ pencil
🖊️ lower left ballpoint pen
📰 newspaper
🔖 bookmark
🏷️ label
`,
  ),
  read(
    "symbols",
    "Symbols",
    `
❤️ red heart|love red heart
🧡 orange heart
💛 yellow heart
💚 green heart
💙 blue heart
💜 purple heart
🖤 black heart
🤍 white heart
🤎 brown heart
💔 broken heart
💕 two hearts
💞 revolving hearts
💓 beating heart
💗 growing heart
💖 sparkling heart
💘 heart with arrow
💝 heart with ribbon
💯 hundred points symbol|perfect
💢 anger symbol
💥 collision symbol
💫 dizzy symbol
💬 speech balloon
💭 thought balloon
💤 sleeping symbol
✅ check mark button|done yes check
☑️ ballot box with check
✔️ check mark
❌ cross mark|no wrong
❎ negative cross mark
➕ plus
➖ minus
➗ division
✖️ multiplication x
❓ question mark ornament
❗ exclamation mark symbol
‼️ double exclamation mark
⁉️ exclamation question mark
⚠️ warning|alert
🚫 no entry
⛔ no entry
🔞 no one under eighteen symbol
♻️ universal recycling symbol
🔔 bell
🔕 bell with cancellation stroke
🎵 musical note
🎶 multiple musical notes
🔴 large red circle
🟠 large orange circle
🟡 large yellow circle
🟢 large green circle
🔵 large blue circle
🟣 large purple circle
⚫ medium black circle
⚪ medium white circle
🟥 large red square
🟩 large green square
🟦 large blue square
🔺 up-pointing red triangle
🔻 down-pointing red triangle
🔶 large orange diamond
🔷 large blue diamond
▶️ right-pointing triangle
⏸️ double vertical bar
⏹️ square for stop
⏩ right-pointing double triangle
🔁 clockwise rightwards and leftwards open circle arrows
🔀 twisted rightwards arrows
🆕 new
🆗 ok
🆒 cool
🆓 free
🆘 sos
🏁 chequered flag
🚩 triangular flag on post
🏳️ white flag
`,
  ),
];

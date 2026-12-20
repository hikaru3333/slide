from osero_ai import OthelloGame, AIPlayer  # AIPlayer が1種類の場合は同じクラスを2つ使う
import time

# それぞれのAIに別のパラメータを読み込ませる（ここではjsonと仮定）
ai1 = AIPlayer()
ai1.load_weights("json/10-10-3.json")  # 学習済みパラメータをロード

ai2 = AIPlayer()
ai2.load_weights("json/10-2-3.json")

game = OthelloGame()

while not game.game_over:
    current_player = game.current_player
    if current_player == 1:
        move = ai1.select_move(game, current_player)
    else:
        move = ai2.select_move(game, current_player)

    if move:
        game.board = game.apply_move(move[0], move[1], current_player)
        game.pass_count = 0
    else:
        game.pass_count += 1
        if game.pass_count >= 2:
            game.game_over = True

    game.current_player = 3 - current_player  # プレイヤー交代

    game.print_board()
    print()

# 最終結果
black, white = game.get_score()
print(f"黒: {black}, 白: {white}")
if black > white:
    print("AI1（黒）の勝ち")
elif white > black:
    print("AI2（白）の勝ち")
else:
    print("引き分け")

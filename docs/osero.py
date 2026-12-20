class Othello:
    def __init__(self):
        # 8x8のボードを初期化。0:空白, 1:黒, 2:白
        self.board = [[0 for _ in range(8)] for _ in range(8)]
        # 初期配置
        self.board[3][3] = 2  # 白
        self.board[3][4] = 1  # 黒
        self.board[4][3] = 1  # 黒
        self.board[4][4] = 2  # 白

        self.current_player = 1  # 1:黒, 2:白
        self.game_over = False
        self.pass_count = 0  # 連続パス回数

    def print_board(self):
        print("  0 1 2 3 4 5 6 7")
        for r in range(8):
            print(f"{r} ", end="")
            for c in range(8):
                if self.board[r][c] == 0:
                    print("- ", end="")
                elif self.board[r][c] == 1:
                    print("B ", end="")  # 黒 (Black)
                else:
                    print("W ", end="")  # 白 (White)
            print()

    def _is_valid_coord(self, r, c):
        return 0 <= r < 8 and 0 <= c < 8

    def _get_flipped_stones(self, r, c, player):
        """
        指定された座標に石を置いたときに裏返せる石のリストを返す。
        合法手でない場合は空のリストを返す。
        """
        if not self._is_valid_coord(r, c) or self.board[r][c] != 0:
            return []

        opponent = 3 - player  # 相手の石
        flipped_stones = []
        directions = [
            (-1, -1), (-1, 0), (-1, 1),
            (0, -1),           (0, 1),
            (1, -1), (1, 0), (1, 1)
        ]

        for dr, dc in directions:
            current_flipped = []
            for i in range(1, 8):
                nr, nc = r + dr * i, c + dc * i
                if not self._is_valid_coord(nr, nc) or self.board[nr][nc] == 0:
                    current_flipped = []  # 途中に空白があればひっくり返せない
                    break
                if self.board[nr][nc] == opponent:
                    current_flipped.append((nr, nc))
                elif self.board[nr][nc] == player:
                    # 自分の石に到達したら、それまでの相手の石がひっくり返せる
                    flipped_stones.extend(current_flipped)
                    break
                else:
                    break  # ありえない状態（0:空白）

        return flipped_stones

    def get_valid_moves(self, player):
        """
        現在のプレイヤーの合法手をすべて返す。
        合法手がない場合は空のリストを返す。
        """
        valid_moves = []
        for r in range(8):
            for c in range(8):
                if self._get_flipped_stones(r, c, player):
                    valid_moves.append((r, c))
        return valid_moves

    def place_stone(self, r, c):
        """
        石を置く処理。合法手でない場合はFalseを返す。
        成功した場合はTrueを返す。
        """
        if self.game_over:
            print("ゲームは終了しています。")
            return False

        flipped = self._get_flipped_stones(r, c, self.current_player)
        if not flipped:
            print("そこには置けません。合法手ではありません。")
            return False

        self.board[r][c] = self.current_player
        for fr, fc in flipped:
            self.board[fr][fc] = self.current_player

        self.pass_count = 0  # 石を置いたのでパス回数をリセット
        self._switch_player()
        return True

    def _switch_player(self):
        self.current_player = 3 - self.current_player
        self._check_game_over()

    def _check_game_over(self):
        """
        ゲーム終了条件をチェックする。
        """
        player1_has_moves = bool(self.get_valid_moves(1))
        player2_has_moves = bool(self.get_valid_moves(2))

        if not player1_has_moves and not player2_has_moves:
            self.game_over = True
        elif (self.current_player == 1 and not player1_has_moves) or \
             (self.current_player == 2 and not player2_has_moves):
            # 現在のプレイヤーがパスした場合
            print(f"プレイヤー{'黒' if self.current_player == 1 else '白'}はパスします。")
            self.pass_count += 1
            if self.pass_count >= 2: # 連続2回パスでゲーム終了
                self.game_over = True
            else:
                self._switch_player() # パスしたら相手のターンへ

    def get_score(self):
        """
        現在のボード上の石の数を数える。
        """
        black_stones = sum(row.count(1) for row in self.board)
        white_stones = sum(row.count(2) for row in self.board)
        return black_stones, white_stones

    def play_game(self):
        """
        ゲームのプレイループ。
        """
        while not self.game_over:
            self.print_board()
            player_name = "黒" if self.current_player == 1 else "白"
            print(f"現在のプレイヤー: {player_name}")

            valid_moves = self.get_valid_moves(self.current_player)
            if not valid_moves:
                print(f"合法手がありません。{player_name}はパスします。")
                self.pass_count += 1
                if self.pass_count >= 2:
                    self.game_over = True
                else:
                    self._switch_player() # パスしたら相手のターンへ
                continue # 次のループへ

            print(f"合法手: {valid_moves}")
            try:
                r = int(input("行を入力してください (0-7): "))
                c = int(input("列を入力してください (0-7): "))
                if self.place_stone(r, c):
                    self.pass_count = 0 # 石を置いたのでパス回数をリセット
                else:
                    print("もう一度入力してください。")
            except ValueError:
                print("無効な入力です。数値を入力してください。")
            except KeyboardInterrupt:
                print("\nゲームを終了します。")
                self.game_over = True

        self.print_board()
        black_score, white_score = self.get_score()
        print("\n--- ゲーム終了 ---")
        print(f"黒の石の数: {black_score}")
        print(f"白の石の数: {white_score}")

        if black_score > white_score:
            print("黒の勝利！")
        elif white_score > black_score:
            print("白の勝利！")
        else:
            print("引き分け！")

# ゲームを実行する
if __name__ == "__main__":
    game = Othello()
    game.play_game()